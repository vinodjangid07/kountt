import type { Metadata } from "next";
import {
  LegalPageLayout,
  type LegalSection,
} from "@/components/ui/legal-page-layout";
import { buildPageMetadata } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "How Kountt handles organizer sign-in details, participant registrations, payment proofs, and ticket verification.",
  path: "/privacy",
});

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    heading: "1. Information we collect",
    body: "When organizers and gate volunteers sign in with Google, Kountt stores their name, email address, and club membership role to authenticate workspace actions. When event participants submit a registration form without creating an account, Kountt collects their name, email address, phone number, custom question responses, and, for paid events, their 12-digit UPI UTR reference and optional payment screenshot.",
  },
  {
    heading: "2. How information is used",
    body: "Submitted registration details are used solely by the host club organizing the event to verify seat eligibility, confirm UPI payments, dispatch status and QR pass emails, and record gate check-ins. Kountt does not sell attendee data or run third-party advertising trackers.",
  },
  {
    heading: "3. Access controls and storage",
    body: "Event data is protected with database row-level security so each organization accesses only its own events. Uploaded payment screenshots reside in private object storage and are accessible only via short-lived signed URLs for verified organizers. Gate volunteers view arrival status without access to payment proofs or approval controls.",
  },
  {
    heading: "4. Third-party services",
    body: "Kountt uses Supabase for authentication, Postgres storage, and realtime updates, Resend for transactional registration emails, and Cloudflare Turnstile where enabled to protect public forms against automated abuse.",
  },
  {
    heading: "5. Deletion and questions",
    body: "Participants who wish to update or remove their registration record can contact the event organizer using the club contact email listed on the event page. Workspace organizers can request full organization removal by reaching out through the project contact link in the footer.",
  },
];

export default function PrivacyPage() {
  return (
    <LegalPageLayout
      title="Privacy Policy"
      effectiveDate="December 17, 2026"
      sections={PRIVACY_SECTIONS}
    />
  );
}
