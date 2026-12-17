import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import type { MemberRole, Organization } from "@/types/database";

export const ACTIVE_ORG_COOKIE = "kountt_org_id";

export interface OrgMembershipItem {
  organization: Organization;
  role: MemberRole;
}

export interface AuthContext {
  user: { id: string; email: string; name: string };
  role: MemberRole;
  organization: Organization;
  memberships: OrgMembershipItem[];
}

export const requireOrgMember = cache(
  async (nextPath = "/dashboard"): Promise<AuthContext> => {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      redirect(`/login?next=${encodeURIComponent(nextPath)}`);
    }

    const { data: rows } = await supabase
      .from("members")
      .select(
        "role, created_at, organization:organizations(id, name, contact_email, created_by, created_at)"
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: true });

    const memberships: OrgMembershipItem[] = [];
    for (const row of rows ?? []) {
      const org = Array.isArray(row.organization)
        ? row.organization[0]
        : row.organization;
      if (org) {
        memberships.push({
          organization: org as Organization,
          role: row.role as MemberRole,
        });
      }
    }

    if (memberships.length === 0) {
      redirect("/onboarding");
    }

    const cookieOrgId = (await cookies()).get(ACTIVE_ORG_COOKIE)?.value;
    const active =
      (cookieOrgId
        ? memberships.find((m) => m.organization.id === cookieOrgId)
        : undefined) ?? memberships[0];

    const meta = user.user_metadata as
      | { full_name?: string; name?: string }
      | undefined;
    const email = user.email ?? "";
    const fallbackName = email.includes("@") ? email.split("@")[0] : "Member";

    return {
      user: {
        id: user.id,
        email,
        name: meta?.full_name ?? meta?.name ?? fallbackName,
      },
      role: active.role,
      organization: active.organization,
      memberships,
    };
  }
);

export function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  const suffix = Math.random().toString(36).slice(2, 6);
  return base ? `${base}-${suffix}` : `event-${suffix}`;
}
