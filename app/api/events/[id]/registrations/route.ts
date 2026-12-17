import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { requireOrgMember } from "@/lib/auth";
import type { EventRecord, RegistrationRecord } from "@/types/database";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { role, organization } = await requireOrgMember(
    `/dashboard/events/${id}/registrations`
  );

  if (role !== "organizer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = await createClient();
  const { data: event } = await supabase
    .from("events")
    .select("id, title, is_paid, price")
    .eq("id", id)
    .eq("organization_id", organization.id)
    .maybeSingle();

  if (!event) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { data: registrations } = await supabase
    .from("registrations")
    .select("*")
    .eq("event_id", id)
    .order("created_at", { ascending: false });

  return NextResponse.json({
    event: event as Pick<EventRecord, "id" | "title" | "is_paid" | "price">,
    registrations: (registrations ?? []) as RegistrationRecord[],
  });
}
