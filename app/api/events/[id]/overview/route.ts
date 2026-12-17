import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { requireOrgMember } from "@/lib/auth";
import type { EventRecord, RegistrationStatus } from "@/types/database";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { role, organization } = await requireOrgMember(`/dashboard/events/${id}`);

  if (role !== "organizer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = await createClient();
  const { data: event } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .eq("organization_id", organization.id)
    .maybeSingle();

  if (!event) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const typedEvent = event as EventRecord;

  const [{ data: regs }, { count: checkedInCount }] = await Promise.all([
    supabase
      .from("registrations")
      .select("id, name, email, status, utr, created_at")
      .eq("event_id", typedEvent.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("check_ins")
      .select("id", { count: "exact", head: true })
      .eq("event_id", typedEvent.id),
  ]);

  const counts = { pending: 0, approved: 0, rejected: 0 };
  for (const r of regs ?? []) {
    if (r.status === "pending") counts.pending += 1;
    else if (r.status === "approved") counts.approved += 1;
    else if (r.status === "rejected") counts.rejected += 1;
  }

  const recentRegs = (regs ?? []).slice(0, 6) as Array<{
    id: string;
    name: string;
    email: string;
    status: RegistrationStatus;
    utr: string | null;
    created_at: string;
  }>;

  return NextResponse.json({
    event: typedEvent,
    counts,
    totalCount: regs?.length ?? 0,
    checkedInCount: checkedInCount ?? 0,
    recentRegs,
  });
}
