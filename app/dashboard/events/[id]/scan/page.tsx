"use client";

import { useParams } from "next/navigation";
import { useEventDetailQuery } from "@/lib/queries";
import { GateScanner } from "@/components/gate-scanner";
import { PageHeader } from "@/components/ui/page-header";
import { ScannerSkeleton } from "@/components/ui/skeleton";

export default function GateScanPage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useEventDetailQuery(id);

  return (
    <div className="space-y-6">
      <PageHeader title="Gate Scanner" />

      {isLoading && !data ? (
        <ScannerSkeleton />
      ) : !data?.event ? (
        <div className="surface-card p-8 text-center text-sm text-ink-secondary">
          Event not found.
        </div>
      ) : data.event.qr_checkin_enabled ? (
        <GateScanner eventId={data.event.id} />
      ) : (
        <div className="surface-card p-8 text-center text-sm text-ink-secondary">
          QR check-in is disabled for this event.
        </div>
      )}
    </div>
  );
}
