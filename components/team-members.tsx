"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys, type TeamPayload } from "@/lib/queries";
import { Badge } from "@/components/ui/badge";
import { SectionCard } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/modal";
import type { MemberRole } from "@/types/database";

export type TeamMemberRow = TeamPayload["members"][number];

export function TeamMembers({
  currentUserId,
  members,
}: {
  currentUserId: string;
  members: TeamMemberRow[];
}) {
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<TeamMemberRow | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleRoleChange(memberId: string, nextRole: MemberRole) {
    setBusyId(memberId);
    setError(null);

    try {
      const res = await fetch(`/api/team/members/${memberId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok || !data.ok) {
        setError(data.error ?? "Failed to update role.");
        return;
      }

      queryClient.setQueryData<TeamPayload>(queryKeys.team, (prev) =>
        prev
          ? {
              ...prev,
              members: prev.members.map((m) =>
                m.id === memberId ? { ...m, role: nextRole } : m
              ),
            }
          : prev
      );
      void queryClient.invalidateQueries({ queryKey: queryKeys.team });
    } finally {
      setBusyId(null);
    }
  }

  async function confirmRemove() {
    if (!removeTarget) return;

    setBusyId(removeTarget.id);
    setError(null);

    try {
      const res = await fetch(`/api/team/members/${removeTarget.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok || !data.ok) {
        setError(data.error ?? "Failed to remove member.");
        return;
      }

      const removedId = removeTarget.id;
      queryClient.setQueryData<TeamPayload>(queryKeys.team, (prev) =>
        prev
          ? {
              ...prev,
              members: prev.members.filter((m) => m.id !== removedId),
            }
          : prev
      );
      setRemoveTarget(null);
      void queryClient.invalidateQueries({ queryKey: queryKeys.team });
    } finally {
      setBusyId(null);
    }
  }

  const targetDisplayName =
    removeTarget?.name || removeTarget?.email || "this member";

  return (
    <>
      <SectionCard title={`Members (${members.length})`}>
        {error && (
          <div className="mb-4 rounded-lg border border-danger-border bg-danger-soft px-3.5 py-2.5 text-sm text-danger">
            {error}
          </div>
        )}

        <div className="divide-y divide-surface-subtle">
          {members.map((m) => {
            const isSelf = m.user_id === currentUserId;
            const displayName = m.name || m.email || m.user_id.slice(0, 8);
            const initial = displayName.charAt(0).toUpperCase();

            return (
              <div
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand">
                    {initial}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-ink">
                        {displayName}
                      </span>
                      {isSelf && <Badge>You</Badge>}
                    </div>
                    <p className="text-xs text-ink-muted">
                      {m.email ?? m.user_id} · Joined{" "}
                      {new Date(m.created_at).toLocaleDateString("en-IN", {
                        dateStyle: "medium",
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {isSelf ? (
                    <Badge variant={m.role === "organizer" ? "brand" : "neutral"}>
                      <span className="capitalize">{m.role}</span>
                    </Badge>
                  ) : (
                    <>
                      <select
                        value={m.role}
                        disabled={busyId === m.id}
                        onChange={(e) =>
                          void handleRoleChange(m.id, e.target.value as MemberRole)
                        }
                        aria-label={`Role for ${displayName}`}
                        className="input-field h-8 w-auto min-w-[116px] py-1 text-xs font-medium"
                      >
                        <option value="volunteer">Volunteer</option>
                        <option value="organizer">Organizer</option>
                      </select>

                      <button
                        type="button"
                        disabled={busyId === m.id}
                        onClick={() => setRemoveTarget(m)}
                        className="btn-danger h-8 rounded-lg px-2.5 text-xs font-medium disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </SectionCard>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        onConfirm={() => void confirmRemove()}
        title="Remove Team Member"
        description={`Remove ${targetDisplayName} from the organization? They will immediately lose access to events and the gate scanner.`}
        confirmLabel="Remove Member"
        destructive
        loading={Boolean(removeTarget && busyId === removeTarget.id)}
      />
    </>
  );
}
