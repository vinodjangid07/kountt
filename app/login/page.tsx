import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { LoginChromeStageLazy } from "@/components/login-stage-lazy";
import {
  NavUnderlineLink,
  RevealGroup,
  RevealItem,
} from "@/components/motion/primitives";
import { ThemeToggle } from "@/components/theme-toggle";
import { PublicHeader } from "@/components/ui/site-header";
import { OG_IMAGE, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to Kountt to manage club events, verify UPI payments, and scan passes at the gate.",
  alternates: {
    canonical: "/login",
  },
  openGraph: {
    title: `Sign In | ${SITE_NAME}`,
    description:
      "Sign in to Kountt to manage club events, verify UPI payments, and scan passes at the gate.",
    url: "/login",
    siteName: SITE_NAME,
    type: "website",
    images: [OG_IMAGE],
  },
  robots: {
    index: false,
    follow: true,
  },
};

async function LoginRedirectGuard({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const rawNext = params.next ?? "/dashboard";
  const next =
    rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : "/dashboard";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect(next);
  }

  return null;
}

async function LoginErrorAlert({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  if (!params.error) return null;

  return (
    <div
      role="alert"
      className="mt-6 rounded-lg border border-danger-border bg-danger-soft px-4 py-3 text-sm text-danger"
    >
      Sign-in failed. Please try again.
    </div>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  return (
    <div className="relative min-h-dvh w-full bg-canvas text-ink lg:flex">
      <Suspense fallback={null}>
        <LoginRedirectGuard searchParams={searchParams} />
      </Suspense>

      <PublicHeader
        overlay
        compactPadding
        rightContent={
          <>
            <NavUnderlineLink href="/" className="hidden lg:inline-block">
              Back home
            </NavUnderlineLink>
            <ThemeToggle />
          </>
        }
      />

      {/* desktop 3d stage */}
      <div className="relative hidden overflow-hidden border-r border-hairline bg-surface/35 lg:flex lg:w-[55%] lg:flex-col lg:justify-end">
        <div className="absolute inset-0 z-10">
          <LoginChromeStageLazy />
        </div>

        <RevealGroup className="pointer-events-none relative z-20 p-12 xl:p-16">
          <RevealItem>
            <p className="text-[clamp(2.25rem,3.6vw,3.5rem)] font-semibold tracking-[-0.04em] leading-[1.03] text-ink">
              Your club&apos;s
              <br />
              event desk.
            </p>
          </RevealItem>
          <RevealItem>
            <p className="mt-4 max-w-md text-base leading-relaxed text-ink-secondary">
              Publish forms, reconcile UPI transfers, and monitor live arrivals
              in one place.
            </p>
          </RevealItem>
        </RevealGroup>
      </div>

      {/* auth panel */}
      <main className="flex min-h-dvh flex-1 flex-col justify-center px-6 py-24 sm:px-10 lg:w-[45%] lg:px-14 xl:px-20">
        <RevealGroup className="mx-auto w-full max-w-sm">
          <RevealItem>
            <h1 className="text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
              Sign in to Kountt
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-secondary">
              Organizers manage events, verify payments, and send passes.
              Volunteers sign in to scan tickets at the gate.
            </p>
          </RevealItem>

          <Suspense fallback={null}>
            <LoginErrorAlert searchParams={searchParams} />
          </Suspense>

          <RevealItem className="mt-8">
            <GoogleSignInButton />
          </RevealItem>

          <RevealItem className="mt-8 border-t border-hairline pt-6 text-xs leading-relaxed text-ink-muted">
            <p>Participants never need an account to register or view passes.</p>
            <p className="mt-2">
              By continuing, you agree to our{" "}
              <Link
                href="/terms"
                className="text-ink-secondary underline underline-offset-4 transition hover:text-ink"
              >
                Terms
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="text-ink-secondary underline underline-offset-4 transition hover:text-ink"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </RevealItem>
        </RevealGroup>
      </main>
    </div>
  );
}
