"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useArrivalsQuery } from "@/lib/queries";
import { LiveArrivals } from "@/components/live-arrivals";
import { PageHeader } from "@/components/ui/page-header";
import { ArrivalsSkeleton } from "@/components/ui/skeleton";

export default function ArrivalsPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useArrivalsQuery(id);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Live Arrivals"
        actions={
          data?.event?.qr_checkin_enabled && (
            <Link
              href={`/dashboard/events/${id}/scan`}
              className="btn-primary inline-flex h-8 items-center rounded-lg px-3.5 text-xs font-medium"
            >
              Open Gate Scanner
            </Link>
          )
        }
      />

      {isLoading && !data ? (
        <ArrivalsSkeleton />
      ) : !data?.event ? (
        <div className="surface-card p-8 text-center text-sm text-ink-secondary">
          Event not found.
        </div>
      ) : (
        <LiveArrivals
          eventId={data.event.id}
          attendees={data.attendees}
          checkIns={data.checkIns}
        />
      )}
    </div>
  );
}
