import { cache, Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { getPublicEventBySlug } from "@/utils/supabase/public";
import { KounttLogo } from "@/components/kountt-logo";
import { RegistrationForm, type PublicEventData } from "@/components/registration-form";
import { SiteFooter } from "@/components/ui/footer";
import { PublicEventSkeleton } from "@/components/ui/skeleton";
import { OG_IMAGE, SITE_NAME } from "@/lib/site";

const loadEventMeta = cache(async (slug: string) => {
  return getPublicEventBySlug(slug);
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await loadEventMeta(slug);

  if (!event) {
    return {
      title: "Event Not Found",
      robots: { index: false, follow: false },
    };
  }

  const whenText = new Date(event.event_date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const entryText = event.is_paid ? `₹${event.price} entry` : "Free entry";
  const rawDesc =
    event.description?.trim() ||
    `${event.title} by ${event.organization.name} on ${whenText} at ${event.venue}. ${entryText}.`;
  const description =
    rawDesc.length > 158 ? `${rawDesc.slice(0, 155).trimEnd()}...` : rawDesc;

  return {
    title: event.title,
    description,
    alternates: {
      canonical: `/e/${slug}`,
    },
    openGraph: {
      title: `${event.title} | ${event.organization.name}`,
      description,
      url: `/e/${slug}`,
      siteName: SITE_NAME,
      type: "website",
      images: [
        {
          ...OG_IMAGE,
          alt: `${event.title} on Kountt`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${event.title} | ${event.organization.name}`,
      description,
      images: [OG_IMAGE.url],
    },
  };
}

async function PublicEventContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data } = await supabase.rpc("get_public_event_by_slug", {
    p_slug: slug,
  });

  if (!data) {
    notFound();
  }

  const event = data as PublicEventData;
  const spotsLeft = Math.max(0, event.capacity - event.spots_taken);

  return (
    <div className="mx-auto w-full max-w-xl flex-1 px-4 py-10">
      <div className="mb-6 flex items-center justify-between text-xs text-ink-secondary">
        <KounttLogo size="sm" href="/" />
        <span>{event.organization.name}</span>
      </div>

      <header className="surface-card p-6 sm:p-7">
        <p className="text-xs font-medium text-brand">
          {event.organization.name}
        </p>
        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          {event.title}
        </h1>

        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-surface-subtle pt-5 text-sm">
          <div>
            <dt className="text-xs text-ink-muted">When</dt>
            <dd className="mt-0.5 font-medium text-ink">
              {new Date(event.event_date).toLocaleString("en-IN", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">Where</dt>
            <dd className="mt-0.5 font-medium text-ink">{event.venue}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">Entry</dt>
            <dd className="mt-0.5 font-medium text-ink">
              {event.is_paid ? `₹${event.price} per ticket` : "Free"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-muted">Availability</dt>
            <dd className="tabular-nums mt-0.5 font-medium text-ink">
              {spotsLeft > 0
                ? `${spotsLeft} of ${event.capacity} spots left`
                : "Full"}
            </dd>
          </div>
        </dl>

        {event.description && (
          <p className="mt-5 whitespace-pre-line border-t border-surface-subtle pt-5 text-sm leading-relaxed text-ink-secondary">
            {event.description}
          </p>
        )}
      </header>

      <div className="mt-6">
        {event.status !== "published" ? (
          <div className="surface-card p-8 text-center">
            <h2 className="text-base font-semibold text-ink">
              Registrations Closed
            </h2>
            <p className="mt-2 text-sm text-ink-secondary">
              This event is not currently accepting registrations. Questions? Contact{" "}
              <a
                href={`mailto:${event.organization.contact_email}`}
                className="font-medium text-ink underline"
              >
                {event.organization.contact_email}
              </a>
              .
            </p>
          </div>
        ) : spotsLeft <= 0 ? (
          <div className="rounded-xl border border-warning-border bg-warning-soft p-8 text-center">
            <h2 className="text-base font-semibold text-warning">
              We&apos;re full
            </h2>
            <p className="mt-2 text-sm text-warning">
              All {event.capacity} spots have been claimed. Contact us at{" "}
              <a
                href={`mailto:${event.organization.contact_email}`}
                className="font-semibold underline"
              >
                {event.organization.contact_email}
              </a>
              .
            </p>
          </div>
        ) : (
          <RegistrationForm event={event} />
        )}
      </div>
    </div>
  );
}

export default function PublicEventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Suspense fallback={<PublicEventSkeleton />}>
        <PublicEventContent params={params} />
      </Suspense>
      <SiteFooter compact />
    </div>
  );
}
