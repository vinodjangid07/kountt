"use client";

import { useRef } from "react";
import { Check, Clock, Lock, X } from "lucide-react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type Variants,
} from "motion/react";
import { KounttLogo } from "@/components/kountt-logo";
import { KOUNTT_EASE } from "@/components/motion/primitives";
import { QrCodeImage } from "@/components/qr-code-image";
import type { RegistrationStatus } from "@/types/database";

export interface TicketPassData {
  id: string;
  name: string;
  email: string;
  status: RegistrationStatus;
  rejectionReason: string | null;
  ticketToken: string | null;
  createdAt: string;
  eventTitle: string;
  eventDate: string;
  venue: string;
  qrCheckinEnabled: boolean;
}

type PassVisualKind = "approved_qr" | "confirmed_entry" | "pending" | "rejected";

const BARCODE_WEIGHTS = [
  2, 1, 3, 1, 2, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1, 1, 2, 2, 1, 3, 1, 2, 1, 1, 2, 3,
];

function TicketBarcode({ muted = false }: { muted?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`flex h-6 w-full items-stretch justify-between gap-[2px] ${
        muted ? "opacity-25" : "opacity-65"
      }`}
    >
      {BARCODE_WEIGHTS.map((w, idx) => (
        <span
          key={idx}
          className="rounded-[1px] bg-ink"
          style={{ flexGrow: w }}
        />
      ))}
    </div>
  );
}

const PASS_THEME: Record<
  PassVisualKind,
  {
    accentBg: string;
    editionLabel: string;
    editionTextCls: string;
    badgeLabel: string;
    badgeCls: string;
  }
> = {
  approved_qr: {
    accentBg: "bg-brand",
    editionLabel: "Gate QR Pass",
    editionTextCls: "text-brand",
    badgeLabel: "Approved",
    badgeCls: "border-brand-border bg-brand-soft text-brand",
  },
  confirmed_entry: {
    accentBg: "bg-success",
    editionLabel: "Confirmed Pass",
    editionTextCls: "text-success",
    badgeLabel: "Confirmed",
    badgeCls: "border-success-border bg-success-soft text-success",
  },
  pending: {
    accentBg: "bg-warning",
    editionLabel: "Awaiting Review",
    editionTextCls: "text-warning",
    badgeLabel: "Pending",
    badgeCls: "border-warning-border bg-warning-soft text-warning",
  },
  rejected: {
    accentBg: "bg-danger",
    editionLabel: "Voided Pass",
    editionTextCls: "text-danger",
    badgeLabel: "Not Approved",
    badgeCls: "border-danger-border bg-danger-soft text-danger",
  },
};

const ticketShineVariants: Variants = {
  rest: { x: "-135%", opacity: 0 },
  hover: {
    x: "135%",
    opacity: [0, 1, 0],
    transition: { duration: 0.9, ease: KOUNTT_EASE },
  },
};

function TicketShineLayer() {
  return (
    <motion.div
      aria-hidden="true"
      variants={ticketShineVariants}
      className="pointer-events-none absolute inset-0 z-20"
      style={{
        background:
          "linear-gradient(112deg, transparent 35%, rgba(148, 163, 184, 0.08) 47%, rgba(255, 255, 255, 0.09) 50%, rgba(148, 163, 184, 0.08) 53%, transparent 65%)",
      }}
    />
  );
}

export function InteractiveTicket({ pass }: { pass: TicketPassData }) {
  const cardRef = useRef<HTMLDivElement>(null);

  const kind: PassVisualKind =
    pass.status === "rejected"
      ? "rejected"
      : pass.status === "pending"
        ? "pending"
        : pass.qrCheckinEnabled && pass.ticketToken
          ? "approved_qr"
          : "confirmed_entry";

  const theme = PASS_THEME[kind];
  const serial = `KNT-${pass.id.slice(0, 8).toUpperCase()}`;

  const parsedEventDate = new Date(pass.eventDate);
  const formattedDate = parsedEventDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const formattedTime = parsedEventDate.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
  const issuedDate = new Date(pass.createdAt).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });

  // Subtle physical card tilt without a bright pointer spotlight
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springCfg = { stiffness: 180, damping: 26, mass: 0.7 };
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [3.5, -3.5]), springCfg);
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-4.5, 4.5]), springCfg);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  function handlePointerLeave() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, ease: KOUNTT_EASE }}
      className="w-full max-w-[390px] lg:max-w-[780px]"
      style={{ perspective: 1200 }}
    >
      <motion.div
        ref={cardRef}
        initial="rest"
        whileHover="hover"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className="relative flex w-full flex-col lg:flex-row"
      >
        {/* MAIN TICKET BODY */}
        <div className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-2xl border border-hairline bg-surface">
          <TicketShineLayer />

          {/* Edge Spine */}
          <div
            aria-hidden="true"
            className={`h-[3px] w-full shrink-0 lg:absolute lg:inset-y-0 lg:left-0 lg:h-auto lg:w-[3px] ${theme.accentBg}`}
          />

          {/* Top Ticket Band */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-hairline px-6 py-4 lg:pl-8">
            <div className="flex items-center gap-3">
              <KounttLogo size="sm" />
              <span className="h-3 w-px bg-hairline-hover" aria-hidden="true" />
              <span
                className={`font-mono text-[11px] font-medium uppercase tracking-[0.08em] ${theme.editionTextCls}`}
              >
                {theme.editionLabel}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="font-mono text-xs tabular-nums text-ink-muted">
                #{serial}
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${theme.badgeCls}`}
              >
                {theme.badgeLabel}
              </span>
            </div>
          </div>

          {/* Core Event Details */}
          <div className="relative z-10 flex flex-1 flex-col justify-between gap-6 px-6 py-6 lg:px-7 lg:pl-8">
            <div>
              <h1
                className={`text-2xl font-semibold tracking-[-0.035em] leading-[1.08] lg:text-[28px] ${
                  kind === "rejected"
                    ? "text-ink-secondary line-through decoration-danger/45"
                    : "text-ink"
                }`}
              >
                {pass.eventTitle}
              </h1>

              {/* Manifest Grid */}
              <dl className="mt-5 grid grid-cols-2 gap-4 border-y border-hairline py-4 lg:grid-cols-3">
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                    Date
                  </dt>
                  <dd className="mt-1 text-sm font-medium tabular-nums text-ink">
                    {formattedDate}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                    Time
                  </dt>
                  <dd className="mt-1 text-sm font-medium tabular-nums text-ink">
                    {formattedTime}
                  </dd>
                </div>
                <div className="col-span-2 lg:col-span-1">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                    Venue
                  </dt>
                  <dd className="mt-1 truncate text-sm font-medium text-ink" title={pass.venue}>
                    {pass.venue}
                  </dd>
                </div>
              </dl>

              {kind === "pending" && (
                <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-warning-border bg-warning-soft/60 px-3.5 py-3 text-xs leading-relaxed text-warning">
                  <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    Seat reserved while organizers verify your submission. Your QR
                    code unlocks here as soon as it is approved.
                  </span>
                </div>
              )}

              {kind === "rejected" && (
                <div className="mt-4 rounded-xl border border-danger-border bg-danger-soft/60 px-3.5 py-3 text-xs leading-relaxed text-danger">
                  <p className="font-medium">
                    This registration was not approved.
                  </p>
                  {pass.rejectionReason && (
                    <p className="mt-1 text-danger/90">
                      Reason: {pass.rejectionReason}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Pass Holder Footer */}
            <div className="flex flex-wrap items-end justify-between gap-4 pt-1">
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                  Pass Holder
                </p>
                <p className="mt-0.5 truncate text-base font-semibold tracking-tight text-ink">
                  {pass.name}
                </p>
                <p className="truncate text-xs text-ink-secondary">
                  {pass.email}
                </p>
              </div>

              <div className="text-right">
                <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                  Issued
                </p>
                <p className="mt-0.5 font-mono text-xs tabular-nums text-ink-secondary">
                  {issuedDate}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* PERFORATION BRIDGE */}
        <div
          aria-hidden="true"
          className="relative z-10 flex items-center justify-center px-5 lg:px-0 lg:py-5"
        >
          <div className="h-px w-full border-t border-dashed border-hairline-hover lg:h-full lg:w-px lg:border-t-0 lg:border-l" />
        </div>

        {/* TEAR-OFF GATE STUB */}
        <div className="relative flex w-full shrink-0 flex-col justify-between overflow-hidden rounded-2xl border border-hairline bg-surface p-5 sm:p-6 lg:w-[252px]">
          <TicketShineLayer />

          {/* Top Stub Meta */}
          <div className="relative z-10 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.08em] text-ink-muted">
            <span>
              {kind === "rejected"
                ? "Void"
                : kind === "pending"
                  ? "On Hold"
                  : "Admit One"}
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className={`h-1.5 w-1.5 rounded-full ${theme.accentBg}`}
              />
              {kind === "approved_qr"
                ? "Single Scan"
                : kind === "confirmed_entry"
                  ? "Guest List"
                  : kind === "pending"
                    ? "Queued"
                    : "Closed"}
            </span>
          </div>

          {/* Center Stub Graphic */}
          <div className="relative z-10 my-5 flex flex-col items-center justify-center">
            {kind === "approved_qr" && pass.ticketToken && (
              <div className="relative p-2.5">
                <span className="pointer-events-none absolute top-0 left-0 h-3.5 w-3.5 rounded-tl border-t border-l border-brand" />
                <span className="pointer-events-none absolute top-0 right-0 h-3.5 w-3.5 rounded-tr border-t border-r border-brand" />
                <span className="pointer-events-none absolute bottom-0 left-0 h-3.5 w-3.5 rounded-bl border-b border-l border-brand" />
                <span className="pointer-events-none absolute right-0 bottom-0 h-3.5 w-3.5 rounded-br border-r border-b border-brand" />
                <div className="rounded-md bg-white p-1.5">
                  <QrCodeImage
                    value={pass.ticketToken}
                    alt="Entry Ticket QR Code"
                    size={156}
                    bare
                  />
                </div>
              </div>
            )}

            {kind === "confirmed_entry" && (
              <div className="flex w-full flex-col items-center rounded-xl border border-success-border bg-success-soft/55 px-4 py-6 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-success-border bg-surface text-success">
                  <Check className="h-5 w-5" strokeWidth={2.5} />
                </div>
                <p className="mt-3 text-sm font-semibold text-ink">
                  Confirmed Entry
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  No QR required at check-in. Show your name at the desk.
                </p>
              </div>
            )}

            {kind === "pending" && (
              <div className="flex w-full flex-col items-center rounded-xl border border-dashed border-warning-border bg-warning-soft/45 px-4 py-6 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-warning-border bg-surface text-warning">
                  <Lock className="h-4 w-4" />
                </div>
                <p className="mt-3 text-sm font-semibold text-ink">
                  Pass Locked
                </p>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  Ticket activates once approved by the host club.
                </p>
              </div>
            )}

            {kind === "rejected" && (
              <div className="flex w-full flex-col items-center rounded-xl border border-danger-border bg-danger-soft/50 px-4 py-6 text-center">
                <div className="flex h-11 w-11 items-center justify-center rounded-full border border-danger-border bg-surface text-danger">
                  <X className="h-5 w-5" strokeWidth={2.3} />
                </div>
                <div className="mt-3 -rotate-3 rounded-md border border-danger bg-surface px-3 py-1 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-danger">
                  Voided
                </div>
                <p className="mt-2 text-xs text-ink-secondary">
                  Entry not valid
                </p>
              </div>
            )}
          </div>

          {/* Bottom Serial & Barcode */}
          <div className="relative z-10 space-y-2">
            <TicketBarcode muted={kind === "pending" || kind === "rejected"} />
            <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-ink-muted">
              <span>
                {kind === "approved_qr" && pass.ticketToken
                  ? `TKN ${pass.ticketToken.slice(0, 8).toUpperCase()}`
                  : serial}
              </span>
              <span className={kind === "rejected" ? "line-through" : ""}>
                {pass.eventDate.slice(0, 4)}
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
