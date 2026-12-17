# Kountt

Free event registration, UPI payment verification, and single-use QR gate check-in for college clubs and campus organizers.

Live at [kountt.vinodjangid.site](https://kountt.vinodjangid.site).

## Features

- **Event Setup & Customization:** Publish event pages with a shareable link, capacity cap, custom registration questions, optional approval gate, and optional gate QR scanning.
- **Accountless Registration:** Students register directly from a link with no account needed, protected by Cloudflare Turnstile and server-side rate limiting. Atomic database capacity checks prevent overselling during simultaneous submissions.
- **UPI Payment & UTR Verification:** Collects 12-digit UTR references (unique per event to prevent reuse) and optional payment screenshots stored in private buckets with signed organizer URLs.
- **Fast Approvals & CSV Auto-Match:** Review entries individually, upload a bank statement CSV to match UTR references and amounts automatically, approve or reject with a reason, and export registration or arrival CSVs.
- **Interactive Passes & Transactional Emails:** Sends HTML approval passes (with embedded QR codes) and rejection updates through Resend, paired with an interactive pass page supporting pending, confirmed, QR-enabled, and voided states.
- **Gate QR Scanning & Live Arrivals:** Invite gate volunteers with scoped permissions to scan single-use QR passes from any phone camera while organizers track check-ins live.

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4
- **Animation & 3D:** Motion (`motion/react`), Three.js, AnimateIcons, Lucide React
- **State & Caching:** TanStack Query, Next.js TopLoader, `next-themes`
- **Backend & Database:** Supabase (PostgreSQL, Row-Level Security, Google OAuth, Realtime, Private Storage)
- **QR, Email & Protection:** `qrcode`, `html5-qrcode`, Resend, Cloudflare Turnstile
- **Hosting:** Netlify

## Credits

Designed & built by [Vinod Jangid](https://vinodjangid.site).
