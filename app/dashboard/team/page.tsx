"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useDashboardContext } from "@/components/dashboard-shell";
import { useTeamQuery } from "@/lib/queries";
import { TeamMembers } from "@/components/team-members";
import { TeamInvites } from "@/components/team-invites";
import { PageHeader } from "@/components/ui/page-header";
import { TeamSkeleton } from "@/components/ui/skeleton";

export default function TeamPage() {
  const router = useRouter();
  const { organizationId, role, userId } = useDashboardContext();
  const { data, isLoading } = useTeamQuery();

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
      <PageHeader title="Team & Volunteers" />

      {isLoading && !data ? (
        <TeamSkeleton />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <TeamMembers
              currentUserId={data?.currentUserId ?? userId}
              members={data?.members ?? []}
            />
          </div>
          <div className="lg:col-span-5">
            <TeamInvites
              organizationId={organizationId}
              userId={userId}
              invites={data?.invites ?? []}
            />
          </div>
        </div>
      )}
    </div>
  );
}
