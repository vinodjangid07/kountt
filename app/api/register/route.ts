import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { checkRateLimit } from "@/lib/rate-limit";

const MAX_SCREENSHOT_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
]);

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") ?? "unknown";
}

async function verifyTurnstile(token: string | null, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    return true;
  }
  if (!token) {
    return false;
  }

  const body = new URLSearchParams({
    secret,
    response: token,
    remoteip: ip,
  });

  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body,
  });

  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return Boolean(data.success);
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const formData = await request.formData();

    const eventId = String(formData.get("eventId") ?? "").trim();
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").trim();
    const utr = String(formData.get("utr") ?? "").trim();
    const turnstileToken = formData.get("turnstileToken")
      ? String(formData.get("turnstileToken"))
      : null;

    if (!eventId || !name || !email || !phone) {
      return NextResponse.json(
        { ok: false, error: "Name, email, and phone are required." },
        { status: 400 }
      );
    }

    const rate = checkRateLimit(`reg:${ip}:${eventId}`, 6, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: `Too many attempts. Please wait ${rate.retryAfterSec}s and try again.`,
        },
        { status: 429 }
      );
    }

    const captchaOk = await verifyTurnstile(turnstileToken, ip);
    if (!captchaOk) {
      return NextResponse.json(
        { ok: false, error: "CAPTCHA verification failed. Please try again." },
        { status: 400 }
      );
    }

    let answers: Record<string, string> = {};
    const rawAnswers = formData.get("answers");
    if (rawAnswers && typeof rawAnswers === "string") {
      try {
        answers = JSON.parse(rawAnswers) as Record<string, string>;
      } catch {
        return NextResponse.json(
          { ok: false, error: "Invalid custom answers format." },
          { status: 400 }
        );
      }
    }

    let screenshotPath: string | null = null;
    const screenshot = formData.get("screenshot");
    if (screenshot instanceof File && screenshot.size > 0) {
      if (screenshot.size > MAX_SCREENSHOT_BYTES) {
        return NextResponse.json(
          { ok: false, error: "Screenshot must be under 5 MB." },
          { status: 400 }
        );
      }
      if (!ALLOWED_MIME_TYPES.has(screenshot.type)) {
        return NextResponse.json(
          { ok: false, error: "Screenshot must be a JPG, PNG, or WebP image." },
          { status: 400 }
        );
      }

      const admin = createAdminClient();
      if (!admin) {
        return NextResponse.json(
          {
            ok: false,
            error:
              "Screenshot upload is not configured yet (missing SUPABASE_SERVICE_ROLE_KEY).",
          },
          { status: 500 }
        );
      }

      const ext = screenshot.name.split(".").pop()?.toLowerCase() || "jpg";
      const filePath = `${eventId}/${crypto.randomUUID()}.${ext}`;
      const buffer = Buffer.from(await screenshot.arrayBuffer());

      const { error: uploadError } = await admin.storage
        .from("payment-screenshots")
        .upload(filePath, buffer, {
          contentType: screenshot.type,
          upsert: false,
        });

      if (uploadError) {
        return NextResponse.json(
          { ok: false, error: "Failed to upload payment screenshot." },
          { status: 500 }
        );
      }
      screenshotPath = filePath;
    }

    const supabase = await createClient();
    const { data, error: rpcError } = await supabase.rpc("submit_registration", {
      p_event_id: eventId,
      p_name: name,
      p_email: email,
      p_phone: phone,
      p_answers: answers,
      p_utr: utr || null,
      p_screenshot_path: screenshotPath,
    });

    if (rpcError) {
      return NextResponse.json(
        { ok: false, error: rpcError.message },
        { status: 400 }
      );
    }

    if (!data?.ok) {
      return NextResponse.json(
        { ok: false, error: data?.error ?? "Registration failed." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      status_token: data.status_token,
      status: data.status,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unexpected error submitting registration." },
      { status: 500 }
    );
  }
}
