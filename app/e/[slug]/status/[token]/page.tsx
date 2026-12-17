import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { CopyLinkButton } from "@/components/copy-link-button";
import { InteractiveTicket } from "@/components/interactive-ticket";
import { ThemeToggle } from "@/components/theme-toggle";
import { SiteFooter } from "@/components/ui/footer";
import { PublicHeader } from "@/components/ui/site-header";
import { Skeleton } from "@/components/ui/skeleton";
import type { RegistrationStatus } from "@/types/database";

export const metadata: Metadata = {
  title: "Event Pass",
  description: "View your registration status and entry pass on Kountt.",
  robots: {
    index: false,
    follow: false,
  },
};

interface StatusPayload {
  id: string;
  name: string;
  email: string;
  status: RegistrationStatus;
  rejection_reason: string | null;
  ticket_token: string | null;
  created_at: string;
  event: {
    id: string;
    slug: string;
    title: string;
    event_date: string;
    venue: string;
    qr_checkin_enabled: boolean;
  };
}

async function StatusTicketStage({
  params,
}: {
  params: Promise<{ slug: string; token: string }>;
}) {
  const { slug, token } = await params;

  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      token
    );
  if (!isUuid) {
    notFound();
  }

  const supabase = await createClient();
  const { data } = await supabase.rpc("get_registration_status", {
    p_status_token: token,
  });

  if (!data) {
    notFound();
  }

  const reg = data as StatusPayload;

  return (
    <>
      <PublicHeader
        rightContent={
          <>
            <CopyLinkButton
              path={`/e/${slug}/status/${token}`}
              label="Copy pass link"
            />
            <ThemeToggle />
          </>
        }
      />

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6 lg:px-10">
        <InteractiveTicket
          pass={{
            id: reg.id,
            name: reg.name,
            email: reg.email,
            status: reg.status,
            rejectionReason: reg.rejection_reason,
            ticketToken: reg.ticket_token,
            createdAt: reg.created_at,
            eventTitle: reg.event.title,
            eventDate: reg.event.event_date,
            venue: reg.event.venue,
            qrCheckinEnabled: reg.event.qr_checkin_enabled,
          }}
        />

        <div className="mt-7 flex items-center justify-center">
          <Link
            href={`/e/${slug}`}
            className="text-xs font-medium text-ink-secondary transition hover:text-ink"
          >
            ← Back to event page
          </Link>
        </div>
      </main>
    </>
  );
}

export default function RegistrationStatusPage({
  params,
}: {
  params: Promise<{ slug: string; token: string }>;
}) {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <Suspense
        fallback={
          <>
            <PublicHeader rightContent={<ThemeToggle />} />
            <main className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6">
              <Skeleton className="h-[580px] w-full max-w-[390px] rounded-2xl lg:h-[340px] lg:max-w-[780px]" />
            </main>
          </>
        }
      >
        <StatusTicketStage params={params} />
      </Suspense>

      <SiteFooter compact />
    </div>
  );
}
