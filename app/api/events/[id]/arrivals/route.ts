import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { requireOrgMember } from "@/lib/auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { organization } = await requireOrgMember(
    `/dashboard/events/${id}/arrivals`
  );
  const supabase = await createClient();

  const { data: event } = await supabase
    .from("events")
    .select("id, title, qr_checkin_enabled")
    .eq("id", id)
    .eq("organization_id", organization.id)
    .maybeSingle();

  if (!event) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const [{ data: attendees }, { data: checkIns }] = await Promise.all([
    supabase
      .from("registrations")
      .select("id, name, email, phone")
      .eq("event_id", id)
      .eq("status", "approved")
      .order("name", { ascending: true }),
    supabase
      .from("check_ins")
      .select("id, registration_id, scanned_at")
      .eq("event_id", id)
      .order("scanned_at", { ascending: false }),
  ]);

  return NextResponse.json({
    event,
    attendees: attendees ?? [],
    checkIns: checkIns ?? [],
  });
}
