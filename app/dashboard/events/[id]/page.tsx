"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useDashboardContext } from "@/components/dashboard-shell";
import { useEventOverviewQuery } from "@/lib/queries";
import { CopyLinkButton } from "@/components/copy-link-button";
import { Badge, StatusBadge } from "@/components/ui/badge";
import { SectionCard, StatCard } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { EventOverviewSkeleton } from "@/components/ui/skeleton";

export default function EventOverviewPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { role } = useDashboardContext();
  const { data, isLoading } = useEventOverviewQuery(id);

  useEffect(() => {
    if (role === "volunteer") {
      router.replace(`/dashboard/events/${id}/arrivals`);
    }
  }, [role, id, router]);

  if (role === "volunteer") {
    return null;
  }

  if (isLoading && !data) {
    return <EventOverviewSkeleton />;
  }

  if (!data?.event) {
    return (
      <div className="surface-card p-8 text-center text-sm text-ink-secondary">
        Event not found.
      </div>
    );
  }

  const { event, counts, totalCount, checkedInCount, recentRegs } = data;
  const spotsTaken = counts.pending + counts.approved;
  const spotsLeft = Math.max(0, event.capacity - spotsTaken);

  return (
    <div className="space-y-6">
      <PageHeader
        title={event.title}
        subtitle={
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <StatusBadge status={event.status} />
            <Badge>{event.is_paid ? `Paid · ₹${event.price}` : "Free"}</Badge>
            <span className="text-[13px] text-ink-secondary">
              {new Date(event.event_date).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}{" "}
              · {event.venue}
            </span>
          </div>
        }
        actions={
          <>
            <CopyLinkButton
              path={`/e/${event.slug}`}
              label="Copy link"
              showIcon={false}
            />
            <Link
              href={`/dashboard/events/${event.id}/arrivals`}
              className="btn-secondary inline-flex h-8 items-center rounded-lg px-3 text-xs font-medium"
            >
              Arrivals
            </Link>
            <Link
              href={`/dashboard/events/${event.id}/edit`}
              className="btn-secondary inline-flex h-8 items-center rounded-lg px-3 text-xs font-medium"
            >
              Settings
            </Link>
            {event.qr_checkin_enabled && (
              <Link
                href={`/dashboard/events/${event.id}/scan`}
                className="btn-primary inline-flex h-8 items-center rounded-lg px-3.5 text-xs font-medium"
              >
                Open Scanner
              </Link>
            )}
          </>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Seats Remaining"
          value={spotsLeft}
          suffix={`/ ${event.capacity}`}
        />
        <StatCard label="Approved" value={counts.approved} tone="success" />
        <StatCard label="Pending Review" value={counts.pending} tone="warning" />
        <StatCard
          label="Checked In"
          value={checkedInCount}
          suffix={`/ ${counts.approved}`}
          tone="brand"
        />
      </section>

      <div className="grid items-stretch gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionCard
            className="h-full"
            title="Recent Registrations"
            action={
              <Link
                href={`/dashboard/events/${event.id}/registrations`}
                className="btn-secondary inline-flex h-8 items-center rounded-lg px-3 text-xs font-medium"
              >
                Manage All ({totalCount})
              </Link>
            }
          >
            {recentRegs.length === 0 ? (
              <p className="py-6 text-center text-[13px] text-ink-muted">
                No registrations yet.
              </p>
            ) : (
              <div className="divide-y divide-surface-subtle">
                {recentRegs.map((r) => (
                  <div
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">
                        {r.name}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {r.email}
                        {r.utr ? ` · UTR ${r.utr}` : ""}
                      </p>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>

        <div className="lg:col-span-5">
          <SectionCard className="h-full" title="Configuration">
            <dl className="divide-y divide-surface-subtle text-sm">
              <div className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-3">
                <dt className="text-[13px] text-ink-secondary">Public Link</dt>
                <dd className="truncate font-mono text-xs text-ink sm:col-span-2">
                  /e/{event.slug}
                </dd>
              </div>
              <div className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-3">
                <dt className="text-[13px] text-ink-secondary">Approval</dt>
                <dd className="text-[13px] text-ink sm:col-span-2">
                  {event.require_approval ? "Required" : "Auto-approve"}
                </dd>
              </div>
              <div className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-3">
                <dt className="text-[13px] text-ink-secondary">QR Check-in</dt>
                <dd className="text-[13px] text-ink sm:col-span-2">
                  {event.qr_checkin_enabled ? "Enabled" : "Disabled"}
                </dd>
              </div>
              {event.is_paid && (
                <>
                  <div className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-3">
                    <dt className="text-[13px] text-ink-secondary">UPI ID</dt>
                    <dd className="truncate font-mono text-xs text-ink sm:col-span-2">
                      {event.upi_id}
                    </dd>
                  </div>
                  <div className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-3">
                    <dt className="text-[13px] text-ink-secondary">Screenshot</dt>
                    <dd className="text-[13px] text-ink sm:col-span-2">
                      {event.require_screenshot ? "Required" : "Optional"}
                    </dd>
                  </div>
                </>
              )}
              <div className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-3">
                <dt className="text-[13px] text-ink-secondary">Questions</dt>
                <dd className="text-[13px] text-ink sm:col-span-2">
                  {event.custom_questions.length === 0
                    ? "None"
                    : event.custom_questions.map((q) => q.label).join(", ")}
                </dd>
              </div>
            </dl>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
