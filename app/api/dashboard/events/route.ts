import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { requireOrgMember } from "@/lib/auth";
import type { EventRecord } from "@/types/database";

export async function GET() {
  const { role, organization } = await requireOrgMember("/dashboard");
  const supabase = await createClient();

  const { data: events } = await supabase
    .from("events")
    .select("*")
    .eq("organization_id", organization.id)
    .order("event_date", { ascending: true });

  const typedEvents = (events ?? []) as EventRecord[];
  const eventIds = typedEvents.map((e) => e.id);
  const countsByEvent: Record<string, { pending: number; approved: number }> = {};
  let totalPending = 0;
  let totalApproved = 0;

  if (eventIds.length > 0) {
    const { data: regs } = await supabase
      .from("registrations")
      .select("event_id, status")
      .in("event_id", eventIds)
      .in("status", ["pending", "approved"]);

    for (const r of regs ?? []) {
      const current = countsByEvent[r.event_id] ?? { pending: 0, approved: 0 };
      if (r.status === "pending") {
        current.pending += 1;
        totalPending += 1;
      } else if (r.status === "approved") {
        current.approved += 1;
        totalApproved += 1;
      }
      countsByEvent[r.event_id] = current;
    }
  }

  return NextResponse.json({
    role,
    events: typedEvents,
    countsByEvent,
    totalApproved,
    totalPending,
  });
}
