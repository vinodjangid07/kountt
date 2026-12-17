"use client";

import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/utils/supabase/client";
import { queryKeys, type ArrivalsPayload } from "@/lib/queries";
import { Badge } from "@/components/ui/badge";

export interface ApprovedAttendee {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface CheckInRow {
  id: string;
  registration_id: string;
  scanned_at: string;
}

type ArrivalFilter = "all" | "arrived" | "pending";

export function LiveArrivals({
  eventId,
  attendees,
  checkIns,
}: {
  eventId: string;
  attendees: ApprovedAttendee[];
  checkIns: CheckInRow[];
}) {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<ArrivalFilter>("all");
  const [search, setSearch] = useState("");
  const [liveConnected, setLiveConnected] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`check_ins:${eventId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "check_ins",
          filter: `event_id=eq.${eventId}`,
        },
        (payload) => {
          const newRow = payload.new as CheckInRow;
          queryClient.setQueryData<ArrivalsPayload>(
            queryKeys.eventArrivals(eventId),
            (prev) => {
              if (!prev) return prev;
              if (
                prev.checkIns.some(
                  (c) => c.registration_id === newRow.registration_id
                )
              ) {
                return prev;
              }
              return { ...prev, checkIns: [newRow, ...prev.checkIns] };
            }
          );
          void queryClient.invalidateQueries({
            queryKey: queryKeys.eventOverview(eventId),
          });
        }
      )
      .subscribe((status) => {
        setLiveConnected(status === "SUBSCRIBED");
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [eventId, queryClient]);

  const checkInByRegId = useMemo(() => {
    const map = new Map<string, CheckInRow>();
    for (const c of checkIns) {
      map.set(c.registration_id, c);
    }
    return map;
  }, [checkIns]);

  const arrivedCount = useMemo(
    () => attendees.filter((a) => checkInByRegId.has(a.id)).length,
    [attendees, checkInByRegId]
  );

  const notArrivedCount = attendees.length - arrivedCount;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return attendees.filter((a) => {
      const hasArrived = checkInByRegId.has(a.id);
      if (filter === "arrived" && !hasArrived) return false;
      if (filter === "pending" && hasArrived) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.phone.toLowerCase().includes(q)
      );
    });
  }, [attendees, checkInByRegId, filter, search]);

  const progressPct =
    attendees.length > 0 ? Math.round((arrivedCount / attendees.length) * 100) : 0;

  return (
    <div className="space-y-5">
      <section className="surface-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-ink-muted">
                Check-in Progress
              </span>
              <Badge variant={liveConnected ? "success" : "neutral"}>
                <span
                  className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
                    liveConnected ? "bg-success" : "bg-ink-muted"
                  }`}
                />
                {liveConnected ? "Live" : "Connecting"}
              </Badge>
            </div>
            <p className="tabular-nums mt-2 text-2xl font-semibold tracking-tight text-ink">
              {arrivedCount}{" "}
              <span className="text-sm font-normal text-ink-muted">
                / {attendees.length} arrived ({progressPct}%)
              </span>
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-ink-muted">Not yet arrived</p>
            <p className="tabular-nums mt-1 text-xl font-semibold text-ink">
              {notArrivedCount}
            </p>
          </div>
        </div>

        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle">
          <div
            className="h-full rounded-full bg-brand transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 rounded-lg border border-hairline bg-surface p-1">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
              filter === "all"
                ? "bg-ink text-canvas"
                : "text-ink-secondary hover:bg-canvas hover:text-ink"
            }`}
          >
            All ({attendees.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter("arrived")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
              filter === "arrived"
                ? "bg-ink text-canvas"
                : "text-ink-secondary hover:bg-canvas hover:text-ink"
            }`}
          >
            Arrived ({arrivedCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter("pending")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
              filter === "pending"
                ? "bg-ink text-canvas"
                : "text-ink-secondary hover:bg-canvas hover:text-ink"
            }`}
          >
            Waiting ({notArrivedCount})
          </button>
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search attendee..."
          className="input-field h-8 sm:w-64"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="surface-card p-10 text-center text-[13px] text-ink-muted">
          No attendees in this view.
        </div>
      ) : (
        <div className="surface-card divide-y divide-surface-subtle overflow-hidden">
          {filtered.map((a) => {
            const ci = checkInByRegId.get(a.id);
            return (
              <div
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5"
              >
                <div>
                  <p className="text-sm font-medium text-ink">{a.name}</p>
                  <p className="text-xs text-ink-muted">
                    {a.email} · {a.phone}
                  </p>
                </div>

                {ci ? (
                  <Badge variant="success">
                    Arrived{" "}
                    {new Date(ci.scanned_at).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Badge>
                ) : (
                  <Badge>Waiting</Badge>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
