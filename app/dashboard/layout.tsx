import { Suspense } from "react";
import type { Metadata } from "next";
import { createClient } from "@/utils/supabase/server";
import { requireOrgMember } from "@/lib/auth";
import {
  DashboardShell,
  type SidebarEventItem,
} from "@/components/dashboard-shell";
import { WorkspaceShellSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Workspace",
  robots: {
    index: false,
    follow: false,
  },
};

async function DashboardLayoutInner({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, role, organization, memberships } = await requireOrgMember("/dashboard");
  const supabase = await createClient();

  const { data: events } = await supabase
    .from("events")
    .select("id, title, slug, qr_checkin_enabled")
    .eq("organization_id", organization.id)
    .order("event_date", { ascending: true });

  return (
    <DashboardShell
      organizationId={organization.id}
      organizationName={organization.name}
      organizations={memberships.map((m) => ({
        id: m.organization.id,
        name: m.organization.name,
        role: m.role,
      }))}
      role={role}
      userId={user.id}
      userName={user.name}
      userEmail={user.email}
      events={(events ?? []) as SidebarEventItem[]}
    >
      {children}
    </DashboardShell>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<WorkspaceShellSkeleton />}>
      <DashboardLayoutInner>{children}</DashboardLayoutInner>
    </Suspense>
  );
}
