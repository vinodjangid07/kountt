"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/utils/supabase/client";
import { queryKeys, type TeamPayload } from "@/lib/queries";
import { CopyLinkButton } from "@/components/copy-link-button";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { SectionCard } from "@/components/ui/card";
import type { MemberRole } from "@/types/database";

export type InviteRow = TeamPayload["invites"][number];

export function TeamInvites({
  organizationId,
  userId,
  invites,
}: {
  organizationId: string;
  userId: string;
  invites: InviteRow[];
}) {
  const queryClient = useQueryClient();
  const [role, setRole] = useState<MemberRole>("volunteer");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function createInvite() {
    setCreating(true);
    setError(null);
    const supabase = createClient();

    const { data, error: insertError } = await supabase
      .from("organization_invites")
      .insert({
        organization_id: organizationId,
        role,
        created_by: userId,
      })
      .select("id, role, token, accepted_at, expires_at, created_at")
      .single();

    if (insertError) {
      setError(insertError.message);
      setCreating(false);
      return;
    }

    queryClient.setQueryData<TeamPayload>(queryKeys.team, (prev) =>
      prev
        ? {
            ...prev,
            invites: [data as InviteRow, ...prev.invites],
          }
        : prev
    );
    setCreating(false);
    void queryClient.invalidateQueries({ queryKey: queryKeys.team });
  }

  async function revokeInvite(id: string) {
    const supabase = createClient();
    const { error: deleteError } = await supabase
      .from("organization_invites")
      .delete()
      .eq("id", id);

    if (!deleteError) {
      queryClient.setQueryData<TeamPayload>(queryKeys.team, (prev) =>
        prev
          ? {
              ...prev,
              invites: prev.invites.filter((i) => i.id !== id),
            }
          : prev
      );
      void queryClient.invalidateQueries({ queryKey: queryKeys.team });
    }
  }

  return (
    <div className="space-y-6">
      <SectionCard title="Invite Link">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as MemberRole)}
            className="input-field w-auto min-w-[200px]"
          >
            <option value="volunteer">Volunteer</option>
            <option value="organizer">Organizer</option>
          </select>

          <button
            type="button"
            onClick={createInvite}
            disabled={creating}
            className="btn-primary h-9 rounded-lg px-4 text-xs font-medium"
          >
            {creating ? "Generating..." : "Create Invite Link"}
          </button>
        </div>

        {error && (
          <p className="mt-3 text-sm text-danger" role="alert">
            {error}
          </p>
        )}
      </SectionCard>

      <SectionCard title="Invite History">
        {invites.length === 0 ? (
          <p className="text-[13px] text-ink-muted">No invite links generated yet.</p>
        ) : (
          <div className="divide-y divide-surface-subtle">
            {invites.map((invite) => {
              const isAccepted = Boolean(invite.accepted_at);
              const isExpired = new Date(invite.expires_at) < new Date();
              const statusLabel = isAccepted
                ? "accepted"
                : isExpired
                  ? "expired"
                  : "active";

              return (
                <div
                  key={invite.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant={invite.role === "organizer" ? "brand" : "neutral"}>
                        <span className="capitalize">{invite.role}</span>
                      </Badge>
                      <StatusBadge status={statusLabel} />
                    </div>

                    {isAccepted ? (
                      <p className="mt-1.5 text-[13px] text-ink-secondary">
                        Accepted by{" "}
                        <span className="font-medium text-ink">
                          {invite.accepted_by_name ||
                            invite.accepted_by_email ||
                            "Team member"}
                        </span>
                        {invite.accepted_by_name && invite.accepted_by_email
                          ? ` (${invite.accepted_by_email})`
                          : ""}
                        {invite.accepted_at
                          ? ` · ${new Date(invite.accepted_at).toLocaleDateString("en-IN", {
                              dateStyle: "medium",
                            })}`
                          : ""}
                      </p>
                    ) : (
                      <p className="mt-1.5 font-mono text-xs text-ink-muted">
                        /invite/{invite.token.slice(0, 12)}...
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {!isAccepted && !isExpired && (
                      <CopyLinkButton path={`/invite/${invite.token}`} label="Copy invite" />
                    )}
                    {!isAccepted && (
                      <button
                        type="button"
                        onClick={() => revokeInvite(invite.id)}
                        className="btn-danger h-8 rounded-lg px-3 text-xs font-medium"
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
