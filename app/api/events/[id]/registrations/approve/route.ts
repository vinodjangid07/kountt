import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { requireOrgMember } from "@/lib/auth";
import { sendApprovalEmail } from "@/lib/email";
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

    const body = (await request.json()) as { registrationIds?: string[] };
    const registrationIds = body.registrationIds ?? [];

    if (!Array.isArray(registrationIds) || registrationIds.length === 0) {
      return NextResponse.json(
        { ok: false, error: "No registrations selected." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { data: event } = await supabase
      .from("events")
      .select("id, slug, title, event_date, venue, qr_checkin_enabled")
      .eq("id", eventId)
      .eq("organization_id", organization.id)
      .maybeSingle();

    if (!event) {
      return NextResponse.json({ ok: false, error: "Event not found." }, { status: 404 });
    }

    const { data: updated, error: rpcError } = await supabase.rpc(
      "approve_registrations",
      {
        p_event_id: eventId,
        p_registration_ids: registrationIds,
      }
    );

    if (rpcError) {
      return NextResponse.json({ ok: false, error: rpcError.message }, { status: 400 });
    }

    const updatedRows = (updated ?? []) as RegistrationRecord[];
    const typedEvent = event as Pick<
      EventRecord,
      "id" | "slug" | "title" | "event_date" | "venue" | "qr_checkin_enabled"
    >;
    const origin = getAppOrigin(request);

    await Promise.allSettled(
      updatedRows.map((reg) =>
        sendApprovalEmail({
          to: reg.email,
          participantName: reg.name,
          eventTitle: typedEvent.title,
          eventDate: typedEvent.event_date,
          venue: typedEvent.venue,
          statusUrl: `${origin}/e/${typedEvent.slug}/status/${reg.status_token}`,
          ticketToken: reg.ticket_token,
          qrEnabled: typedEvent.qr_checkin_enabled,
        })
      )
    );

    return NextResponse.json({ ok: true, updated: updatedRows });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to approve registrations." },
      { status: 500 }
    );
  }
}
