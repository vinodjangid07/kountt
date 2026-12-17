import type { Metadata } from "next";
import Link from "next/link";
import {
  LegalPageLayout,
  type LegalSection,
} from "@/components/ui/legal-page-layout";
import { buildPageMetadata } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Service",
  description:
    "Terms governing event creation, organizer payment verification, attendee tickets, and use of Kountt.",
  path: "/terms",
});

const TERMS_SECTIONS: LegalSection[] = [
  {
    heading: "1. Service overview",
    body: "Kountt provides event registration, payment reference collection, and QR gate check-in software for college clubs, student organizations, and independent event hosts. By creating a workspace or submitting an event registration, you agree to these terms.",
  },
  {
    heading: "2. Organizer responsibilities and UPI payments",
    body: "Kountt does not process, hold, or settle funds. Any paid ticket transfers sent via UPI go directly from the participant to the host club's designated UPI ID. Organizers are solely responsible for verifying 12-digit UTR entries, approving or rejecting registrations accurately, honoring issued event passes, and handling refunds according to their club policies.",
  },
  {
    heading: "3. Pass validity and gate entry",
    body: "Approved tickets generate a unique single-use pass token. Once checked in by an authorized volunteer or organizer, the pass is marked used and cannot be reused for additional entries.",
  },
  {
    heading: "4. Acceptable use",
    body: "You agree not to submit fraudulent UTR numbers, attempt to bypass rate limits or capacity locks, scrape attendee records, or use Kountt for unlawful or misleading events. Accounts or events engaging in abuse may be suspended without notice.",
  },
  {
    heading: "5. Availability",
    body: (
      <>
        Kountt is provided on an &quot;as is&quot; basis without warranties of
        uninterrupted uptime or fitness for a particular purpose. Please review
        our{" "}
        <Link
          href="/privacy"
          className="font-medium text-ink underline underline-offset-4 hover:text-brand"
        >
          Privacy Policy
        </Link>{" "}
        for details on how data is stored.
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPageLayout
      title="Terms of Service"
      effectiveDate="December 17, 2026"
      sections={TERMS_SECTIONS}
    />
  );
}
