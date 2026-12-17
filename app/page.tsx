import { cache, Suspense } from "react";
import { createClient } from "@/utils/supabase/server";
import { Hero3DK } from "@/components/hero-3d-k";
import { LandingLoader } from "@/components/landing-loader";
import {
  LandingHeroReveal,
  WorkflowShowcase,
} from "@/components/landing-showcase";
import {
  NavUnderlineLink,
  RevealItem,
  ScrollReveal,
} from "@/components/motion/primitives";
import { ThemeToggle } from "@/components/theme-toggle";
import { SiteFooter } from "@/components/ui/footer";
import { LuxuryCobaltLink } from "@/components/ui/luxury-button";
import { PublicHeader } from "@/components/ui/site-header";

const getSignedInState = cache(async (): Promise<boolean> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return Boolean(user);
});

function DefaultNavActions() {
  return (
    <div className="flex items-center gap-4">
      <NavUnderlineLink href="/login">Sign in</NavUnderlineLink>
      <LuxuryCobaltLink href="/login" label="Get started" size="sm" />
    </div>
  );
}

async function NavAuthActions() {
  const isSignedIn = await getSignedInState();

  if (isSignedIn) {
    return <LuxuryCobaltLink href="/dashboard" label="Dashboard" size="sm" />;
  }

  return <DefaultNavActions />;
}

async function WorkspacePrimaryCta() {
  const isSignedIn = await getSignedInState();

  return (
    <LuxuryCobaltLink
      href={isSignedIn ? "/dashboard" : "/login"}
      label={isSignedIn ? "Open workspace" : "Start an event"}
      size="lg"
    />
  );
}

const GUARANTEES = [
  {
    title: "Atomic seat capacity",
    description:
      "Concurrent registrations cannot oversell your last spot. Pending and approved seats are locked inside one Postgres transaction while rejections release capacity right away.",
  },
  {
    title: "Unique UTR verification",
    description:
      "Forwarded payment screenshots and reused reference numbers are blocked at database level through a 12-digit format check and an event-scoped unique index.",
  },
  {
    title: "Single-use QR tickets",
    description:
      "Approved passes carry an unguessable token instead of personal data. Gate check-ins commit atomically so repeat scans are rejected even across two gate phones.",
  },
  {
    title: "Role-scoped access",
    description:
      "Organizers review entries, reconcile bank CSVs, and view private payment proofs via signed URLs. Volunteers scan tickets and watch live arrivals without admin access.",
  },
];

export default function Home() {
  return (
    <div className="relative flex min-h-screen flex-col bg-canvas text-ink">
      <LandingLoader />

      <PublicHeader
        overlay
        rightContent={
          <>
            <NavUnderlineLink href="#workflow" className="hidden sm:inline">
              How it works
            </NavUnderlineLink>
            <NavUnderlineLink href="#architecture" className="hidden sm:inline">
              Security
            </NavUnderlineLink>
            <ThemeToggle />
            <Suspense fallback={<DefaultNavActions />}>
              <NavAuthActions />
            </Suspense>
          </>
        }
      />

      <main className="flex-1">
        {/* Full-viewport Hero on Desktop; natural tight vertical rhythm on Tablet & Mobile */}
        <section className="relative flex w-full flex-col overflow-hidden px-6 pt-24 pb-14 sm:px-10 sm:pt-28 sm:pb-16 lg:min-h-dvh lg:justify-between lg:px-14 lg:pt-28 lg:pb-12 xl:px-20">
          <div className="hidden lg:block lg:absolute lg:inset-0 lg:z-10">
            <Hero3DK />
          </div>

          <LandingHeroReveal className="flex flex-1 flex-col justify-between">
            <div className="pointer-events-none relative z-20 lg:max-w-[50%]">
              <RevealItem>
                <h1 className="text-[clamp(2.4rem,5.4vw,5.5rem)] font-semibold tracking-[-0.045em] leading-[0.97] text-ink">
                  Share one link.
                  <br />
                  Verify every pass.
                  <br />
                  Scan at the gate.
                </h1>
              </RevealItem>
            </div>

            <RevealItem className="my-5 h-[290px] w-full sm:my-6 sm:h-[380px] md:h-[420px] lg:hidden">
              <Hero3DK />
            </RevealItem>

            <div className="pointer-events-none relative z-20 flex flex-col gap-6 pt-2 lg:mt-auto lg:flex-row lg:items-end lg:justify-between lg:pt-6">
              <RevealItem>
                <p className="max-w-md text-base leading-[1.6] text-ink-secondary sm:text-[17px]">
                  Create an event page in minutes. Students register without
                  creating an account, pay via UPI with a 12-digit UTR, and walk
                  in with a single-use QR ticket.
                </p>
              </RevealItem>

              <RevealItem className="pointer-events-auto flex flex-wrap items-center gap-5">
                <Suspense
                  fallback={
                    <LuxuryCobaltLink
                      href="/login"
                      label="Start an event"
                      size="lg"
                    />
                  }
                >
                  <WorkspacePrimaryCta />
                </Suspense>
                <NavUnderlineLink href="#workflow" className="py-1">
                  See how it works
                </NavUnderlineLink>
              </RevealItem>
            </div>
          </LandingHeroReveal>
        </section>

        {/* How it works — Tightly Proportioned Product Specimens */}
        <section
          id="workflow"
          className="bg-surface py-20 sm:py-24 lg:py-32"
        >
          <div className="w-full px-6 sm:px-10 lg:px-14 xl:px-20">
            <ScrollReveal>
              <h2 className="max-w-2xl text-3xl font-semibold tracking-[-0.03em] leading-[1.12] text-ink sm:text-4xl lg:text-5xl">
                Everything organizers need from sign-up link to door check-in.
              </h2>
            </ScrollReveal>

            <ScrollReveal delay={0.08}>
              <WorkflowShowcase />
            </ScrollReveal>
          </div>
        </section>

        {/* Security & Reliability — Asymmetric Staggered Spread */}
        <section
          id="architecture"
          className="bg-canvas py-20 sm:py-24 lg:py-32"
        >
          <div className="w-full px-6 sm:px-10 lg:px-14 xl:px-20">
            <ScrollReveal className="max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-[-0.03em] leading-[1.12] text-ink sm:text-4xl lg:text-5xl">
                Built to hold up when everyone registers at once.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-secondary">
                Forms and shared spreadsheets break under fest-week rush. Kountt
                enforces capacity limits, unique payment references, and
                one-time scans inside Postgres.
              </p>
            </ScrollReveal>

            <ScrollReveal
              delay={0.08}
              className="mt-14 grid gap-x-14 gap-y-12 md:grid-cols-2 lg:mt-20 lg:gap-x-24 lg:gap-y-16"
            >
              {GUARANTEES.map((item, idx) => (
                <article
                  key={item.title}
                  className={`max-w-lg ${idx % 2 === 1 ? "md:translate-y-8" : ""}`}
                >
                  <div
                    aria-hidden="true"
                    className="mb-4 h-[2px] w-7 bg-brand"
                  />
                  <h3 className="text-xl font-semibold tracking-tight text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed text-ink-secondary">
                    {item.description}
                  </p>
                </article>
              ))}
            </ScrollReveal>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="bg-surface py-20 sm:py-24 lg:py-32">
          <ScrollReveal className="flex w-full flex-col items-start justify-between gap-8 px-6 sm:px-10 lg:flex-row lg:items-end lg:px-14 xl:px-20">
            <div>
              <h2 className="max-w-2xl text-3xl font-semibold tracking-[-0.035em] leading-[1.08] text-ink sm:text-5xl">
                Launch your next event page in minutes.
              </h2>
              <p className="mt-3 text-base text-ink-secondary">
                Free for campus clubs, workshops, hackathons, and student fests.
              </p>
            </div>

            <div className="shrink-0">
              <Suspense
                fallback={
                  <LuxuryCobaltLink
                    href="/login"
                    label="Start an event"
                    size="lg"
                  />
                }
              >
                <WorkspacePrimaryCta />
              </Suspense>
            </div>
          </ScrollReveal>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
