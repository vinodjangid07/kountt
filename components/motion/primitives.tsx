"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { MotionConfig, motion, useInView, type Variants } from "motion/react";

export const KOUNTT_EASE = [0.22, 1, 0.36, 1] as const;

export type IntroPhase = "loading" | "lifting" | "ready";

interface LandingIntroContextValue {
  introPhase: IntroPhase;
  heroReady: boolean;
  webglReady: boolean;
  markWebglReady: () => void;
  beginLift: () => void;
  finishIntro: () => void;
}

const LandingIntroContext = createContext<LandingIntroContextValue>({
  introPhase: "ready",
  heroReady: true,
  webglReady: false,
  markWebglReady: () => {},
  beginLift: () => {},
  finishIntro: () => {},
});

export function useLandingIntro() {
  return useContext(LandingIntroContext);
}

// shares intro state across routes without blocking prerender
export function AppMotionProvider({ children }: { children: React.ReactNode }) {
  const [introPhase, setIntroPhase] = useState<IntroPhase>("loading");
  const [webglReady, setWebglReady] = useState(false);

  const markWebglReady = useCallback(() => {
    setWebglReady(true);
  }, []);

  const beginLift = useCallback(() => {
    setIntroPhase((prev) => (prev === "loading" ? "lifting" : prev));
  }, []);

  const finishIntro = useCallback(() => {
    setIntroPhase("ready");
  }, []);

  useEffect(() => {
    if (window.location.pathname !== "/" && introPhase !== "ready") {
      const id = requestAnimationFrame(() => {
        setIntroPhase("ready");
      });
      return () => cancelAnimationFrame(id);
    }
  }, [introPhase]);

  useEffect(() => {
    if (introPhase !== "lifting") return;
    // ensure scroll unlocks if exit callback is skipped
    const guard = window.setTimeout(() => {
      setIntroPhase("ready");
    }, 800);
    return () => window.clearTimeout(guard);
  }, [introPhase]);

  return (
    <MotionConfig reducedMotion="user">
      <LandingIntroContext.Provider
        value={{
          introPhase,
          heroReady: introPhase === "ready",
          webglReady,
          markWebglReady,
          beginLift,
          finishIntro,
        }}
      >
        {children}
      </LandingIntroContext.Provider>
    </MotionConfig>
  );
}

const groupVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.02,
    },
  },
};

const itemVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 14,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: KOUNTT_EASE,
    },
  },
};

export function RevealGroup({
  children,
  ready = true,
  className,
}: {
  children: React.ReactNode;
  ready?: boolean;
  className?: string;
}) {
  return (
    <motion.div
      variants={groupVariants}
      initial="hidden"
      animate={ready ? "visible" : "hidden"}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function RevealItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div variants={itemVariants} className={className}>
      {children}
    </motion.div>
  );
}

export function ScrollReveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.16 });
  const { heroReady } = useLandingIntro();
  const visible = heroReady && inView;

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 18 }}
      animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
      transition={{ duration: 0.58, delay, ease: KOUNTT_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const underlineVariants: Variants = {
  rest: { scaleX: 0 },
  hover: { scaleX: 1 },
};

export function NavUnderlineLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  const inner = (
    <motion.span
      initial="rest"
      whileHover="hover"
      whileFocus="hover"
      className="relative inline-block whitespace-nowrap py-0.5 text-sm font-medium text-ink-secondary transition-colors hover:text-ink"
    >
      <span>{children}</span>
      <motion.span
        aria-hidden="true"
        variants={underlineVariants}
        transition={{ duration: 0.28, ease: KOUNTT_EASE }}
        className="pointer-events-none absolute right-0 bottom-0 left-0 h-px origin-left bg-current"
      />
    </motion.span>
  );

  const outerCls = className || "inline-block";

  if (href.startsWith("#")) {
    return (
      <a href={href} className={outerCls}>
        {inner}
      </a>
    );
  }

  return (
    <Link href={href} className={outerCls}>
      {inner}
    </Link>
  );
}
