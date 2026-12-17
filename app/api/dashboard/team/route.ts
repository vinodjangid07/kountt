import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { createAdminClient } from "@/utils/supabase/admin";
import { requireOrgMember } from "@/lib/auth";
import type { MemberRole } from "@/types/database";

interface UserProfile {
  name: string | null;
  email: string | null;
}

async function resolveUserProfiles(
  userIds: string[]
): Promise<Map<string, UserProfile>> {
  const map = new Map<string, UserProfile>();
  const admin = createAdminClient();
  if (!admin || userIds.length === 0) return map;

  const uniqueIds = Array.from(new Set(userIds));
  await Promise.all(
    uniqueIds.map(async (uid) => {
      const { data } = await admin.auth.admin.getUserById(uid);
      if (data?.user) {
        const meta = data.user.user_metadata as
          | { full_name?: string; name?: string }
          | undefined;
        map.set(uid, {
          name: meta?.full_name ?? meta?.name ?? null,
          email: data.user.email ?? null,
        });
      }
    })
  );

  return map;
}

export async function GET() {
  const { user, role, organization } = await requireOrgMember("/dashboard/team");

  if (role !== "organizer") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const supabase = await createClient();
  const [{ data: rawMembers }, { data: rawInvites }] = await Promise.all([
    supabase
      .from("members")
      .select("id, user_id, role, created_at")
      .eq("organization_id", organization.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("organization_invites")
      .select("id, role, token, accepted_by, accepted_at, expires_at, created_at")
      .eq("organization_id", organization.id)
      .order("created_at", { ascending: false }),
  ]);

  const userIdsToResolve: string[] = [];
  for (const m of rawMembers ?? []) userIdsToResolve.push(m.user_id);
  for (const inv of rawInvites ?? []) {
    if (inv.accepted_by) userIdsToResolve.push(inv.accepted_by);
  }

  const profiles = await resolveUserProfiles(userIdsToResolve);

  const members = (rawMembers ?? []).map((m) => {
    const profile = profiles.get(m.user_id);
    return {
      id: m.id,
      user_id: m.user_id,
      role: m.role as MemberRole,
      created_at: m.created_at,
      name: profile?.name ?? null,
      email: profile?.email ?? (m.user_id === user.id ? user.email : null),
    };
  });

  const invites = (rawInvites ?? []).map((inv) => {
    const profile = inv.accepted_by ? profiles.get(inv.accepted_by) : undefined;
    return {
      id: inv.id,
      role: inv.role as MemberRole,
      token: inv.token,
      accepted_at: inv.accepted_at,
      accepted_by_name: profile?.name ?? null,
      accepted_by_email: profile?.email ?? null,
      expires_at: inv.expires_at,
      created_at: inv.created_at,
    };
  });

  return NextResponse.json({
    currentUserId: user.id,
    members,
    invites,
  });
}
