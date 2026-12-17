"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDashboardContext } from "@/components/dashboard-shell";
import { useRegistrationsQuery } from "@/lib/queries";
import { RegistrationsManager } from "@/components/registrations-manager";
import { PageHeader } from "@/components/ui/page-header";
import { RegistrationsSkeleton } from "@/components/ui/skeleton";

export default function RegistrationsPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { role } = useDashboardContext();
  const { data, isLoading } = useRegistrationsQuery(id);

  useEffect(() => {
    if (role === "volunteer") {
      router.replace(`/dashboard/events/${id}/arrivals`);
    }
  }, [role, id, router]);

  if (role === "volunteer") {
    return null;
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Registrations" />

      {isLoading && !data ? (
        <RegistrationsSkeleton />
      ) : !data?.event ? (
        <div className="surface-card p-8 text-center text-sm text-ink-secondary">
          Event not found.
        </div>
      ) : (
        <RegistrationsManager
          event={data.event}
          registrations={data.registrations}
        />
      )}
    </div>
  );
}
