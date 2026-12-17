import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import type { MemberRole, Organization } from "@/types/database";

export interface AuthContext {
  user: { id: string; email: string; name: string };
  role: MemberRole;
  organization: Organization;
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

    const { data: membership } = await supabase
      .from("members")
      .select(
        "role, organization:organizations(id, name, contact_email, created_by, created_at)"
      )
      .eq("user_id", user.id)
      .limit(1)
      .maybeSingle();

    if (!membership) {
      redirect("/onboarding");
    }

    const org = Array.isArray(membership.organization)
      ? membership.organization[0]
      : membership.organization;

    if (!org) {
      redirect("/onboarding");
    }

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
      role: membership.role as MemberRole,
      organization: org as Organization,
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
