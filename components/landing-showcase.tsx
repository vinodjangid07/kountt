"use client";

import { useRef, useState } from "react";
import { Check, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "motion/react";
import {
  KOUNTT_EASE,
  RevealGroup,
  useLandingIntro,
} from "@/components/motion/primitives";

const WORKFLOW_STEPS = [
  {
    id: "publish",
    title: "Publish your event link",
    summary:
      "Set seat capacity, add custom club questions, and choose free registration or UPI ticketing. Forms close automatically when capacity is reached.",
  },
  {
    id: "verify",
    title: "Approve payments fast",
    summary:
      "Review 12-digit UTR numbers, upload a bank CSV to auto-match transfers, and approve attendees in bulk. Passes go out automatically by email.",
  },
  {
    id: "scan",
    title: "Check guests in live",
    summary:
      "Invite gate volunteers with a single link so any phone camera scans QR passes in under a second while arrivals sync live.",
  },
];

const UTR_ROWS = [
  {
    name: "Aarav Mehta",
    utr: "4312 8840 1924",
    amount: "₹199",
    status: "Approved",
    ok: true,
  },
  {
    name: "Diya Nair",
    utr: "4312 7104 8831",
    amount: "₹199",
    status: "Approved",
    ok: true,
  },
  {
    name: "Rohan Kulkarni",
    utr: "4312 8840 1924",
    amount: "₹199",
    status: "Duplicate UTR",
    ok: false,
  },
  {
    name: "Meera Joshi",
    utr: "4313 0092 5510",
    amount: "₹199",
    status: "Approved",
    ok: true,
  },
];

const QR_MATRIX_CELLS = [
  { r: 1, c: 4, brand: false },
  { r: 2, c: 4, brand: true },
  { r: 3, c: 4, brand: false },
  { r: 4, c: 1, brand: false },
  { r: 4, c: 2, brand: true },
  { r: 4, c: 3, brand: false },
  { r: 4, c: 4, brand: true },
  { r: 4, c: 5, brand: false },
  { r: 4, c: 6, brand: true },
  { r: 4, c: 7, brand: false },
  { r: 5, c: 4, brand: true },
  { r: 6, c: 4, brand: false },
  { r: 7, c: 4, brand: true },
  { r: 5, c: 5, brand: false },
  { r: 5, c: 7, brand: true },
  { r: 6, c: 6, brand: true },
  { r: 7, c: 5, brand: true },
  { r: 7, c: 7, brand: false },
];

const ARRIVAL_HEIGHTS = [24, 34, 28, 44, 38, 58, 50, 68, 60, 76, 68, 86, 80, 96];

function SwitchIndicator() {
  return (
    <div className="flex h-4 w-7 shrink-0 items-center justify-end rounded-full bg-brand px-0.5">
      <div className="h-3 w-3 rounded-full bg-white" />
    </div>
  );
}

function PublishSpecimen() {
  return (
    <div className="w-full min-w-0 space-y-3">
      <div className="min-w-0 rounded-xl border border-hairline bg-surface p-4 sm:p-5">
        <div className="flex min-w-0 items-center justify-between gap-2.5 rounded-lg border border-hairline bg-canvas px-3 py-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-brand" />
            <span className="truncate font-mono text-xs text-ink">
              kountt.vinodjangid.site/e/hack-night
            </span>
          </div>
          <span className="shrink-0 rounded-full border border-success-border bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success">
            Live
          </span>
        </div>

        <div className="mt-4 space-y-2 sm:mt-5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-ink-secondary">Seat capacity</span>
            <span className="font-mono tabular-nums font-medium text-ink">
              148 / 150
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
            <motion.div
              initial={{ scaleX: 0.4 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.65, ease: KOUNTT_EASE }}
              className="h-full w-[98%] origin-left rounded-full bg-brand"
            />
          </div>
        </div>

        <div className="mt-4 grid min-w-0 gap-2.5 sm:mt-5 sm:grid-cols-2 sm:gap-3">
          <div className="flex min-w-0 items-center justify-between gap-2 rounded-lg border border-hairline bg-canvas px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-ink">
                UPI Ticketing
              </p>
              <p className="mt-0.5 truncate font-mono text-[11px] text-ink-secondary">
                ₹199 · 12-digit UTR
              </p>
            </div>
            <SwitchIndicator />
          </div>

          <div className="flex min-w-0 items-center justify-between gap-2 rounded-lg border border-hairline bg-canvas px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-ink">
                Gate QR Check-in
              </p>
              <p className="mt-0.5 truncate text-[11px] text-ink-secondary">
                Single-use pass token
              </p>
            </div>
            <SwitchIndicator />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 px-1 text-xs text-ink-secondary">
        <span className="truncate">Auto-closes on seat 150</span>
        <span className="shrink-0 font-mono text-ink-muted">
          Postgres row lock
        </span>
      </div>
    </div>
  );
}

function VerifySpecimen() {
  return (
    <div className="w-full min-w-0 overflow-hidden rounded-xl border border-hairline bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-4 py-3">
        <span className="text-xs font-medium text-ink">
          Bank CSV Auto-Match
        </span>
        <div className="flex items-center gap-2 text-[11px] font-medium">
          <span className="rounded-full border border-success-border bg-success-soft px-2 py-0.5 text-success">
            3 Verified
          </span>
          <span className="rounded-full border border-danger-border bg-danger-soft px-2 py-0.5 text-danger">
            1 Blocked
          </span>
        </div>
      </div>

      <div className="divide-y divide-hairline">
        {UTR_ROWS.map((row, idx) => (
          <motion.div
            key={row.name}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.32,
              delay: idx * 0.055,
              ease: KOUNTT_EASE,
            }}
            className="flex min-w-0 items-center justify-between gap-3 px-4 py-2.5 text-xs"
          >
            <div className="min-w-0">
              <p className="truncate font-medium text-ink">{row.name}</p>
              <p className="mt-0.5 truncate font-mono text-[11px] tabular-nums text-ink-secondary">
                UTR {row.utr}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <span className="hidden font-mono tabular-nums text-ink-secondary sm:inline">
                {row.amount}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                  row.ok
                    ? "border-success-border bg-success-soft text-success"
                    : "border-danger-border bg-danger-soft text-danger"
                }`}
              >
                {row.ok ? (
                  <Check className="h-3 w-3" strokeWidth={2.5} />
                ) : (
                  <X className="h-3 w-3" strokeWidth={2.5} />
                )}
                {row.status}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function QrFinderSquare({ cobalt = false }: { cobalt?: boolean }) {
  return (
    <div
      className={`flex h-full w-full items-center justify-center rounded-md border-[3px] ${
        cobalt ? "border-brand" : "border-ink"
      }`}
    >
      <div
        className={`h-3 w-3 rounded-[2px] sm:h-3.5 sm:w-3.5 ${
          cobalt ? "bg-brand" : "bg-ink"
        }`}
      />
    </div>
  );
}

function CheckinSpecimen() {
  return (
    <div className="grid w-full min-w-0 items-stretch gap-3 sm:grid-cols-[164px_1fr] sm:gap-4">
      <div className="flex items-center justify-center rounded-xl border border-hairline bg-surface p-3.5 sm:p-4">
        <div className="relative h-28 w-28 shrink-0 p-2 sm:h-32 sm:w-32">
          <span className="pointer-events-none absolute top-0 left-0 h-3.5 w-3.5 rounded-tl border-t-2 border-l-2 border-brand" />
          <span className="pointer-events-none absolute top-0 right-0 h-3.5 w-3.5 rounded-tr border-t-2 border-r-2 border-brand" />
          <span className="pointer-events-none absolute bottom-0 left-0 h-3.5 w-3.5 rounded-bl border-b-2 border-l-2 border-brand" />
          <span className="pointer-events-none absolute right-0 bottom-0 h-3.5 w-3.5 rounded-br border-r-2 border-b-2 border-brand" />

          <div className="grid h-full w-full grid-cols-7 grid-rows-7 gap-1">
            <div style={{ gridColumn: "1 / 4", gridRow: "1 / 4" }}>
              <QrFinderSquare />
            </div>
            <div style={{ gridColumn: "5 / 8", gridRow: "1 / 4" }}>
              <QrFinderSquare cobalt />
            </div>
            <div style={{ gridColumn: "1 / 4", gridRow: "5 / 8" }}>
              <QrFinderSquare />
            </div>

            {QR_MATRIX_CELLS.map((cell, idx) => (
              <div
                key={idx}
                style={{ gridColumn: cell.c, gridRow: cell.r }}
                className={`rounded-[2px] ${
                  cell.brand ? "bg-brand" : "bg-ink-secondary/75"
                }`}
              />
            ))}
          </div>

          <motion.div
            aria-hidden="true"
            animate={{ y: [4, 104, 4] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute top-0 right-1 left-1 h-[2px] rounded-full bg-brand"
          />
        </div>
      </div>

      <div className="flex min-w-0 flex-col justify-between rounded-xl border border-hairline bg-surface p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink">Aarav Mehta</p>
            <p className="mt-0.5 truncate text-xs text-ink-secondary">
              Admitted at Main Gate
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-success-border bg-success-soft px-2 py-0.5 font-mono text-[11px] font-medium text-success">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            Valid
          </span>
        </div>

        <div className="mt-4 sm:mt-5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="text-ink-secondary">Live arrivals</span>
            <span className="font-mono tabular-nums font-medium text-ink">
              112 / 148
            </span>
          </div>

          <div className="flex h-16 items-end gap-1 overflow-hidden border-b border-hairline pb-1 sm:h-20">
            {ARRIVAL_HEIGHTS.map((pct, idx) => (
              <motion.div
                key={idx}
                initial={{ scaleY: 0.15 }}
                animate={{ scaleY: 1 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.022,
                  ease: KOUNTT_EASE,
                }}
                style={{ height: `${pct}%` }}
                className={`flex-1 origin-bottom rounded-t-sm ${
                  idx >= ARRIVAL_HEIGHTS.length - 2
                    ? "bg-success"
                    : idx >= ARRIVAL_HEIGHTS.length - 5
                      ? "bg-brand"
                      : "bg-ink-muted/35"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function WorkflowShowcase() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const next = Math.min(
      Math.floor(latest * WORKFLOW_STEPS.length),
      WORKFLOW_STEPS.length - 1
    );
    if (next !== activeIndex) {
      setActiveIndex(next);
    }
  });

  function jumpToStep(idx: number) {
    setActiveIndex(idx);
    const track = trackRef.current;
    if (!track) return;

    const top = track.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(track.offsetHeight - window.innerHeight, 0);
    const targetY =
      top + ((idx + 0.15) / WORKFLOW_STEPS.length) * scrollable;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  }

  const activeStep = WORKFLOW_STEPS[activeIndex] ?? WORKFLOW_STEPS[0];

  return (
    <div ref={trackRef} className="relative h-[250vh] w-full sm:h-[270vh]">
      <div className="sticky top-0 flex min-h-dvh w-full flex-col justify-center px-6 py-12 sm:px-10 lg:px-14 lg:py-16 xl:px-20">
        <h2 className="max-w-2xl text-2xl font-semibold tracking-[-0.03em] leading-[1.12] text-ink sm:text-4xl lg:text-5xl">
          Everything organizers need from sign-up link to door check-in.
        </h2>

        <div className="mt-6 grid min-w-0 items-center gap-6 sm:mt-8 lg:mt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:gap-14 xl:grid-cols-[minmax(0,1fr)_minmax(0,560px)] xl:gap-20">
          {/* mobile and tablet step readout */}
          <div className="min-w-0 lg:hidden">
            <div className="flex gap-2">
              {WORKFLOW_STEPS.map((step, idx) => (
                <button
                  key={step.id}
                  type="button"
                  aria-label={step.title}
                  onClick={() => jumpToStep(idx)}
                  className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                    idx === activeIndex ? "bg-brand" : "bg-hairline"
                  }`}
                />
              ))}
            </div>

            <div className="mt-4 min-h-[96px] sm:min-h-[84px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStep.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: KOUNTT_EASE }}
                >
                  <h3 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                    {activeStep.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
                    {activeStep.summary}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* desktop interactive step rail */}
          <div className="hidden min-w-0 space-y-2 lg:block">
            {WORKFLOW_STEPS.map((step, idx) => {
              const isOpen = idx === activeIndex;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => jumpToStep(idx)}
                  className={`group relative block w-full py-5 pl-6 text-left transition-opacity duration-300 ${
                    isOpen ? "opacity-100" : "opacity-45 hover:opacity-80"
                  }`}
                >
                  {isOpen ? (
                    <motion.span
                      layoutId="workflow-active-rail"
                      transition={{ duration: 0.28, ease: KOUNTT_EASE }}
                      aria-hidden="true"
                      className="absolute top-5 bottom-5 left-0 w-[2px] rounded-full bg-brand"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="absolute top-5 bottom-5 left-0 w-[2px] rounded-full bg-hairline"
                    />
                  )}

                  <h3 className="text-2xl font-semibold tracking-tight text-ink">
                    {step.title}
                  </h3>
                  <p
                    className={`mt-2 max-w-lg text-[15px] leading-relaxed text-ink-secondary transition-opacity duration-300 ${
                      isOpen ? "opacity-100" : "opacity-75"
                    }`}
                  >
                    {step.summary}
                  </p>
                </button>
              );
            })}
          </div>

          {/* visual specimen frame */}
          <div className="mx-auto flex min-h-[270px] w-full min-w-0 max-w-[560px] items-center justify-center overflow-hidden rounded-2xl border border-hairline bg-canvas p-4 sm:min-h-[320px] sm:p-7 lg:mx-0 lg:ml-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: KOUNTT_EASE }}
                className="w-full min-w-0"
              >
                {activeIndex === 0 && <PublishSpecimen />}
                {activeIndex === 1 && <VerifySpecimen />}
                {activeIndex === 2 && <CheckinSpecimen />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LandingHeroReveal({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { heroReady } = useLandingIntro();

  return (
    <RevealGroup ready={heroReady} className={className}>
      {children}
    </RevealGroup>
  );
}
