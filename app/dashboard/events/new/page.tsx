"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDashboardContext } from "@/components/dashboard-shell";
import { EventForm } from "@/components/event-form";
import { PageHeader } from "@/components/ui/page-header";

export default function NewEventPage() {
  const router = useRouter();
  const { organizationId, role } = useDashboardContext();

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
      <PageHeader title="Create New Event" />
      <EventForm organizationId={organizationId} />
    </div>
  );
}
