"use client";

import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys, type RegistrationsPayload } from "@/lib/queries";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/skeleton";
import type { EventRecord, RegistrationRecord, RegistrationStatus } from "@/types/database";

type FilterTab = "all" | RegistrationStatus;

export function RegistrationsManager({
  event,
  registrations,
}: {
  event: Pick<EventRecord, "id" | "title" | "is_paid" | "price">;
  registrations: RegistrationRecord[];
}) {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<FilterTab>(() =>
    registrations.some((r) => r.status === "pending") ? "pending" : "all"
  );
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [matchedUtrs, setMatchedUtrs] = useState<Set<string>>(new Set());

  const [busyId, setBusyId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [screenshotOpen, setScreenshotOpen] = useState(false);
  const [screenshotUrl, setScreenshotUrl] = useState<string | null>(null);
  const [screenshotLoading, setScreenshotLoading] = useState(false);

  const [rejectTarget, setRejectTarget] = useState<RegistrationRecord | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const counts = useMemo(() => {
    const c = { all: registrations.length, pending: 0, approved: 0, rejected: 0 };
    for (const r of registrations) {
      c[r.status] += 1;
    }
    return c;
  }, [registrations]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return registrations.filter((r) => {
      if (tab !== "all" && r.status !== tab) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        (r.utr ?? "").includes(q)
      );
    });
  }, [registrations, tab, search]);

  const selectablePending = useMemo(
    () => filtered.filter((r) => r.status === "pending"),
    [filtered]
  );

  const allPendingSelected =
    selectablePending.length > 0 &&
    selectablePending.every((r) => selectedIds.has(r.id));

  function toggleSelectAll() {
    if (allPendingSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(selectablePending.map((r) => r.id)));
    }
  }

  function toggleOne(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function approveIds(ids: string[]) {
    if (ids.length === 0) return;
    setError(null);

    if (ids.length === 1) setBusyId(ids[0]);
    else setBulkBusy(true);

    try {
      const res = await fetch(`/api/events/${event.id}/registrations/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationIds: ids }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        updated?: RegistrationRecord[];
        error?: string;
      };

      if (!res.ok || !data.ok || !data.updated) {
        setError(data.error ?? "Failed to approve.");
        return;
      }

      const updatedMap = new Map(data.updated.map((u) => [u.id, u]));
      queryClient.setQueryData<RegistrationsPayload>(
        queryKeys.eventRegistrations(event.id),
        (prev) =>
          prev
            ? {
                ...prev,
                registrations: prev.registrations.map(
                  (r) => updatedMap.get(r.id) ?? r
                ),
              }
            : prev
      );
      setSelectedIds((prev) => {
        const next = new Set(prev);
        for (const id of ids) next.delete(id);
        return next;
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.eventRegistrations(event.id),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.eventOverview(event.id),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.events });
    } finally {
      setBusyId(null);
      setBulkBusy(false);
    }
  }

  async function submitReject(e: React.FormEvent) {
    e.preventDefault();
    if (!rejectTarget) return;

    setBusyId(rejectTarget.id);
    setError(null);

    try {
      const res = await fetch(`/api/events/${event.id}/registrations/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          registrationId: rejectTarget.id,
          reason: rejectReason.trim(),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        updated?: RegistrationRecord;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.updated) {
        setError(data.error ?? "Failed to reject.");
        return;
      }

      queryClient.setQueryData<RegistrationsPayload>(
        queryKeys.eventRegistrations(event.id),
        (prev) =>
          prev
            ? {
                ...prev,
                registrations: prev.registrations.map((r) =>
                  r.id === data.updated!.id ? data.updated! : r
                ),
              }
            : prev
      );
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(rejectTarget.id);
        return next;
      });
      setRejectTarget(null);
      setRejectReason("");
      void queryClient.invalidateQueries({
        queryKey: queryKeys.eventRegistrations(event.id),
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.eventOverview(event.id),
      });
      void queryClient.invalidateQueries({ queryKey: queryKeys.events });
    } finally {
      setBusyId(null);
    }
  }

  async function openScreenshot(path: string) {
    setScreenshotOpen(true);
    setScreenshotLoading(true);
    setScreenshotUrl(null);
    setError(null);

    const res = await fetch(
      `/api/events/${event.id}/screenshot?path=${encodeURIComponent(path)}`
    );
    const data = (await res.json()) as { ok?: boolean; url?: string; error?: string };
    setScreenshotLoading(false);

    if (!res.ok || !data.url) {
      setScreenshotOpen(false);
      setError(data.error ?? "Could not load screenshot.");
      return;
    }

    setScreenshotUrl(data.url);
  }

  async function handleBankCsv(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const found = new Set(text.match(/\b\d{12}\b/g) ?? []);
    setMatchedUtrs(found);

    const matchedIds = registrations
      .filter((r) => r.status === "pending" && r.utr && found.has(r.utr))
      .map((r) => r.id);

    if (matchedIds.length > 0) {
      setSelectedIds(new Set(matchedIds));
    }
    e.target.value = "";
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 rounded-lg border border-hairline bg-surface p-1">
          {(["pending", "approved", "rejected", "all"] as FilterTab[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition ${
                tab === t
                  ? "bg-ink text-canvas"
                  : "text-ink-secondary hover:bg-canvas hover:text-ink"
              }`}
            >
              {t} <span className="tabular-nums opacity-80">({counts[t]})</span>
            </button>
          ))}
        </div>

        <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone, or UTR..."
            className="input-field h-8 w-full sm:w-64 lg:w-72"
          />

          {event.is_paid && (
            <label className="btn-secondary inline-flex h-8 cursor-pointer items-center rounded-lg px-3 text-xs font-medium">
              Match Bank CSV
              <input
                type="file"
                accept=".csv,text/csv"
                onChange={handleBankCsv}
                className="hidden"
              />
            </label>
          )}

          {selectedIds.size > 0 && (
            <button
              type="button"
              disabled={bulkBusy}
              onClick={() => approveIds(Array.from(selectedIds))}
              className="inline-flex h-8 items-center rounded-lg bg-success px-3.5 text-xs font-medium text-white transition hover:opacity-90 disabled:opacity-50"
            >
              {bulkBusy ? "Approving..." : `Approve Selected (${selectedIds.size})`}
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      {selectablePending.length > 0 && (
        <div className="flex items-center gap-2 px-1">
          <input
            id="select-all-pending"
            type="checkbox"
            checked={allPendingSelected}
            onChange={toggleSelectAll}
            className="h-4 w-4 accent-brand"
          />
          <label htmlFor="select-all-pending" className="text-xs font-medium text-ink-secondary">
            Select all pending ({selectablePending.length})
          </label>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="surface-card p-10 text-center text-[13px] text-ink-muted">
          No registrations match this view.
        </div>
      ) : (
        <div className="surface-card divide-y divide-surface-subtle overflow-hidden">
          {filtered.map((reg) => {
            const answerEntries = Object.entries(reg.answers ?? {}).filter(
              ([, v]) => String(v ?? "").trim().length > 0
            );
            const isUtrMatched = Boolean(reg.utr && matchedUtrs.has(reg.utr));

            return (
              <div key={reg.id} className="p-4 transition hover:bg-canvas sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    {reg.status === "pending" && (
                      <input
                        type="checkbox"
                        checked={selectedIds.has(reg.id)}
                        onChange={() => toggleOne(reg.id)}
                        aria-label={`Select ${reg.name}`}
                        className="mt-1 h-4 w-4 accent-brand"
                      />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-ink">{reg.name}</h3>
                        <StatusBadge status={reg.status} />
                        {isUtrMatched && <Badge variant="success">CSV matched</Badge>}
                      </div>

                      <p className="mt-1 text-[13px] text-ink-secondary">
                        {reg.email} · {reg.phone}
                      </p>

                      {reg.utr && (
                        <p className="mt-1 font-mono text-xs text-ink">
                          UTR <span className="font-semibold">{reg.utr}</span>
                        </p>
                      )}

                      {answerEntries.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {answerEntries.map(([k, v]) => (
                            <span
                              key={k}
                              className="rounded-md bg-surface-subtle px-2.5 py-0.5 text-xs text-ink-secondary"
                            >
                              <span className="font-medium text-ink">{k}:</span> {v}
                            </span>
                          ))}
                        </div>
                      )}

                      {reg.status === "rejected" && reg.rejection_reason && (
                        <p className="mt-2 text-xs text-danger">
                          <span className="font-medium">Reason:</span> {reg.rejection_reason}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {reg.screenshot_path && (
                      <button
                        type="button"
                        onClick={() => openScreenshot(reg.screenshot_path!)}
                        className="btn-secondary h-8 rounded-lg px-3 text-xs font-medium"
                      >
                        Screenshot
                      </button>
                    )}

                    {reg.status !== "approved" && (
                      <button
                        type="button"
                        disabled={busyId === reg.id}
                        onClick={() => approveIds([reg.id])}
                        className="h-8 rounded-lg bg-success px-3 text-xs font-medium text-white transition hover:opacity-90 disabled:opacity-50"
                      >
                        Approve
                      </button>
                    )}

                    {reg.status !== "rejected" && (
                      <button
                        type="button"
                        disabled={busyId === reg.id}
                        onClick={() => {
                          setRejectTarget(reg);
                          setRejectReason(reg.rejection_reason ?? "");
                        }}
                        className="btn-danger h-8 rounded-lg px-3 text-xs font-medium disabled:opacity-50"
                      >
                        Reject
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={screenshotOpen}
        onClose={() => {
          setScreenshotOpen(false);
          setScreenshotUrl(null);
        }}
        title="Payment Screenshot"
        maxWidth="max-w-lg"
      >
        {screenshotLoading ? (
          <Skeleton className="h-64 w-full rounded-lg" />
        ) : (
          screenshotUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={screenshotUrl}
              alt="Payment proof"
              className="mx-auto max-h-[70vh] w-auto rounded-lg border border-hairline"
            />
          )
        )}
      </Modal>

      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={rejectTarget ? `Reject ${rejectTarget.name}` : "Reject Registration"}
        description="Add an optional reason (shown on their status page and email)."
      >
        <form onSubmit={submitReject}>
          <textarea
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="e.g., UTR could not be verified in our bank statement."
            className="input-field"
          />
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRejectTarget(null)}
              className="btn-secondary rounded-lg px-3.5 py-2 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={Boolean(rejectTarget && busyId === rejectTarget.id)}
              className="rounded-lg bg-danger px-3.5 py-2 text-xs font-medium text-white transition hover:opacity-90 disabled:opacity-50"
            >
              {rejectTarget && busyId === rejectTarget.id
                ? "Rejecting..."
                : "Confirm Reject"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
