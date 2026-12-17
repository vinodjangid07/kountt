import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { requireOrgMember } from "@/lib/auth";
import { sendRejectionEmail } from "@/lib/email";
import { getAppOrigin } from "@/lib/site";
import type { EventRecord, RegistrationRecord } from "@/types/database";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: eventId } = await params;
    const { role, organization } = await requireOrgMember(`/dashboard/events/${eventId}/registrations`);

    if (role !== "organizer") {
      return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
    }

    const body = (await request.json()) as {
      registrationId?: string;
      reason?: string;
    };

    if (!body.registrationId) {
      return NextResponse.json(
        { ok: false, error: "registrationId is required." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { data: event } = await supabase
      .from("events")
      .select("id, slug, title")
      .eq("id", eventId)
      .eq("organization_id", organization.id)
      .maybeSingle();

    if (!event) {
      return NextResponse.json({ ok: false, error: "Event not found." }, { status: 404 });
    }

    const { data: updated, error: rpcError } = await supabase.rpc(
      "reject_registration",
      {
        p_registration_id: body.registrationId,
        p_reason: body.reason ?? "",
      }
    );

    if (rpcError) {
      return NextResponse.json({ ok: false, error: rpcError.message }, { status: 400 });
    }

    const reg = updated as RegistrationRecord;
    const typedEvent = event as Pick<EventRecord, "id" | "slug" | "title">;
    const origin = getAppOrigin(request);

    await Promise.allSettled([
      sendRejectionEmail({
        to: reg.email,
        participantName: reg.name,
        eventTitle: typedEvent.title,
        reason: reg.rejection_reason,
        statusUrl: `${origin}/e/${typedEvent.slug}/status/${reg.status_token}`,
      }),
    ]);

    return NextResponse.json({ ok: true, updated: reg });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to reject registration." },
      { status: 500 }
    );
  }
}
