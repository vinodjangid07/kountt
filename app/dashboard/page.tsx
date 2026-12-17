"use client";

import Link from "next/link";
import { useDashboardContext } from "@/components/dashboard-shell";
import { useEventsQuery } from "@/lib/queries";
import { CopyLinkButton } from "@/components/copy-link-button";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { DashboardSkeleton } from "@/components/ui/skeleton";

export default function DashboardPage() {
  const { role } = useDashboardContext();
  const { data, isLoading } = useEventsQuery();

  const events = data?.events ?? [];
  const countsByEvent = data?.countsByEvent ?? {};
  const totalApproved = data?.totalApproved ?? 0;
  const totalPending = data?.totalPending ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Events"
        actions={
          role === "organizer" && (
            <Link
              href="/dashboard/events/new"
              className="btn-primary inline-flex h-8 items-center rounded-lg px-3.5 text-xs font-medium"
            >
              New Event
            </Link>
          )
        }
      />

      {isLoading && !data ? (
        <DashboardSkeleton />
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Total Events" value={events.length} tone="brand" />
            <StatCard label="Approved Attendees" value={totalApproved} tone="success" />
            <StatCard label="Pending Review" value={totalPending} tone="warning" />
          </section>

      <section>
        {events.length === 0 ? (
          <div className="surface-card p-10 text-center">
            <p className="text-sm font-medium text-ink">No events yet</p>
            <p className="mt-1 text-[13px] text-ink-secondary">
              {role === "organizer"
                ? "Create your first event to generate a shareable link."
                : "No events published yet."}
            </p>
            {role === "organizer" && (
              <Link
                href="/dashboard/events/new"
                className="btn-primary mt-5 inline-flex h-8 items-center rounded-lg px-4 text-xs font-medium"
              >
                Create Event
              </Link>
            )}
          </div>
        ) : (
          <div className="surface-card divide-y divide-surface-subtle overflow-hidden">
            {events.map((ev) => {
              const counts = countsByEvent[ev.id] ?? { pending: 0, approved: 0 };
              const taken = counts.pending + counts.approved;

              return (
                <div
                  key={ev.id}
                  className="flex flex-wrap items-center justify-between gap-4 p-4 transition hover:bg-canvas sm:p-5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={ev.status} />
                      <Badge>{ev.is_paid ? `₹${ev.price}` : "Free"}</Badge>
                      {counts.pending > 0 && (
                        <Badge variant="warning">{counts.pending} pending</Badge>
                      )}
                    </div>

                    <h2 className="mt-2 text-base font-semibold tracking-tight text-ink">
                      {ev.title}
                    </h2>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-ink-secondary">
                      <span>
                        {new Date(ev.event_date).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                      <span className="text-hairline-hover">·</span>
                      <span>{ev.venue}</span>
                      <span className="text-hairline-hover">·</span>
                      <span className="tabular-nums">
                        {taken} / {ev.capacity} seats claimed
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <CopyLinkButton
                      path={`/e/${ev.slug}`}
                      label="Copy link"
                      showIcon={false}
                    />
                    {ev.qr_checkin_enabled && (
                      <Link
                        href={`/dashboard/events/${ev.id}/scan`}
                        className="btn-secondary inline-flex h-8 items-center rounded-lg px-3 text-xs font-medium"
                      >
                        Scanner
                      </Link>
                    )}
                    {role === "organizer" && (
                      <Link
                        href={`/dashboard/events/${ev.id}`}
                        className="btn-primary inline-flex h-8 items-center rounded-lg px-3.5 text-xs font-medium"
                      >
                        Manage
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
          </section>
        </>
      )}
    </div>
  );
}
