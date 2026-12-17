"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDashboardContext } from "@/components/dashboard-shell";
import { useEventDetailQuery } from "@/lib/queries";
import { EventForm } from "@/components/event-form";
import { PageHeader } from "@/components/ui/page-header";
import { FormSkeleton } from "@/components/ui/skeleton";

export default function EditEventPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { organizationId, role } = useDashboardContext();
  const { data, isLoading } = useEventDetailQuery(id);

  useEffect(() => {
    if (role !== "organizer") {
      router.replace("/dashboard");
    }
  }, [role, router]);

  if (role !== "organizer") {
    return null;
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" />

      {isLoading && !data ? (
        <FormSkeleton />
      ) : !data?.event ? (
        <div className="surface-card p-8 text-center text-sm text-ink-secondary">
          Event not found.
        </div>
      ) : (
        <EventForm organizationId={organizationId} initialEvent={data.event} />
      )}
    </div>
  );
}
