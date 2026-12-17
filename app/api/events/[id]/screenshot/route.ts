import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { requireOrgMember } from "@/lib/auth";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: eventId } = await params;
  const { role, organization } = await requireOrgMember(`/dashboard/events/${eventId}/registrations`);

  if (role !== "organizer") {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const path = searchParams.get("path") ?? "";
  const escapedEventId = eventId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const validPathPattern = new RegExp(
    `^${escapedEventId}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.(jpg|jpeg|png|webp|heic)$`,
    "i"
  );

  if (path.includes("..") || path.includes("\\") || !validPathPattern.test(path)) {
    return NextResponse.json({ ok: false, error: "Invalid screenshot path" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: event } = await supabase
    .from("events")
    .select("id")
    .eq("id", eventId)
    .eq("organization_id", organization.id)
    .maybeSingle();

  if (!event) {
    return NextResponse.json({ ok: false, error: "Event not found" }, { status: 404 });
  }

  const storageClient = createAdminClient() ?? supabase;
  const { data, error } = await storageClient.storage
    .from("payment-screenshots")
    .createSignedUrl(path, 120);

  if (error || !data?.signedUrl) {
    return NextResponse.json(
      { ok: false, error: "Could not load screenshot" },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, url: data.signedUrl });
}
