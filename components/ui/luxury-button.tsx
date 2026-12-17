"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion, type Variants } from "motion/react";
import { KOUNTT_EASE } from "@/components/motion/primitives";

const rollPrimaryVariants: Variants = {
  rest: { y: "0%" },
  hover: {
    y: "-115%",
    transition: { duration: 0.34, ease: KOUNTT_EASE },
  },
};

const rollSecondaryVariants: Variants = {
  rest: { y: "115%" },
  hover: {
    y: "0%",
    transition: { duration: 0.34, ease: KOUNTT_EASE },
  },
};

const arrowVariants: Variants = {
  rest: { x: 0, y: 0 },
  hover: {
    x: 2,
    y: -2,
    transition: { duration: 0.25, ease: KOUNTT_EASE },
  },
};

const sheenVariants: Variants = {
  rest: { x: "-120%", opacity: 0 },
  hover: {
    x: "120%",
    opacity: 1,
    transition: { duration: 0.65, ease: KOUNTT_EASE },
  },
};

const shellTapVariants: Variants = {
  rest: { y: 0, scale: 1 },
  hover: { y: -1, scale: 1, transition: { duration: 0.2, ease: KOUNTT_EASE } },
  tap: { y: 0, scale: 0.985, transition: { duration: 0.12 } },
};

function CobaltInner({
  label,
  leading,
  spot,
  justifyBetween = false,
  arrowSize = "h-3.5 w-3.5",
}: {
  label: string;
  leading?: React.ReactNode;
  spot: { x: number; y: number; active: boolean };
  justifyBetween?: boolean;
  arrowSize?: string;
}) {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(130px circle at ${spot.x}% ${spot.y}%, rgba(255, 255, 255, 0.24), transparent 72%)`,
        }}
      />

      <motion.span
        aria-hidden="true"
        variants={sheenVariants}
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(110deg, transparent 28%, rgba(255, 255, 255, 0.24) 50%, transparent 72%)",
        }}
      />

      <span
        className={`relative z-10 flex items-center ${
          justifyBetween ? "gap-3" : "gap-2"
        }`}
      >
        {leading}
        <span className="inline-grid overflow-hidden">
          <motion.span variants={rollPrimaryVariants} className="col-start-1 row-start-1">
            {label}
          </motion.span>
          <motion.span
            variants={rollSecondaryVariants}
            aria-hidden="true"
            className="col-start-1 row-start-1"
          >
            {label}
          </motion.span>
        </span>
      </span>

      <motion.span variants={arrowVariants} className="relative z-10 inline-flex shrink-0">
        <ArrowUpRight className={arrowSize} aria-hidden="true" />
      </motion.span>
    </>
  );
}

function usePointerSpot<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  function onPointerMove(e: React.PointerEvent<T>) {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  }

  function onPointerLeave() {
    setSpot((s) => ({ ...s, active: false }));
  }

  return { ref, spot, onPointerMove, onPointerLeave };
}

export function LuxuryCobaltLink({
  href,
  label,
  size = "md",
}: {
  href: string;
  label: string;
  size?: "sm" | "md" | "lg";
}) {
  const { ref, spot, onPointerMove, onPointerLeave } =
    usePointerSpot<HTMLAnchorElement>();

  const sizeCls =
    size === "sm"
      ? "h-8 px-3.5 text-xs rounded-lg"
      : size === "lg"
        ? "h-12 px-6 text-sm rounded-lg"
        : "h-10 px-5 text-sm rounded-lg";

  return (
    <motion.div
      className="inline-flex"
      initial="rest"
      whileHover="hover"
      whileTap="tap"
      variants={shellTapVariants}
    >
      <Link
        ref={ref}
        href={href}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        className={`btn-primary inline-flex items-center justify-center gap-2 font-medium ${sizeCls}`}
      >
        <CobaltInner label={label} spot={spot} />
      </Link>
    </motion.div>
  );
}

export function LuxuryCobaltButton({
  label,
  leading,
  onClick,
  disabled = false,
  className = "",
  justifyBetween = false,
  arrowSize = "h-4 w-4",
}: {
  label: string;
  leading?: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  justifyBetween?: boolean;
  arrowSize?: string;
}) {
  const { ref, spot, onPointerMove, onPointerLeave } =
    usePointerSpot<HTMLButtonElement>();

  return (
    <motion.div
      className="w-full"
      initial="rest"
      whileHover={disabled ? undefined : "hover"}
      whileTap={disabled ? undefined : "tap"}
      variants={shellTapVariants}
    >
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        disabled={disabled}
        className={`btn-primary relative flex items-center overflow-hidden font-medium disabled:cursor-not-allowed disabled:opacity-60 ${
          justifyBetween ? "justify-between" : "justify-center gap-2"
        } ${className}`}
      >
        <CobaltInner
          label={label}
          leading={leading}
          spot={spot}
          justifyBetween={justifyBetween}
          arrowSize={arrowSize}
        />
      </button>
    </motion.div>
  );
}
