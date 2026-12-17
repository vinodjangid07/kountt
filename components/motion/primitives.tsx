"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import Link from "next/link";
import { MotionConfig, motion, type Variants } from "motion/react";

export const KOUNTT_EASE = [0.22, 1, 0.36, 1] as const;

interface LandingIntroContextValue {
  introActive: boolean;
  heroReady: boolean;
  webglReady: boolean;
  markWebglReady: () => void;
  completeIntro: () => void;
}

const LandingIntroContext = createContext<LandingIntroContextValue>({
  introActive: false,
  heroReady: true,
  webglReady: false,
  markWebglReady: () => {},
  completeIntro: () => {},
});

export function useLandingIntro() {
  return useContext(LandingIntroContext);
}

/**
 * Lives in root layout across route changes so return navigation (/login -> /)
 * never replays the cold-entry loader curtain or delays hero choreography.
 * Avoids calling usePathname() in the root provider so dynamic routes prerender cleanly.
 */
export function AppMotionProvider({ children }: { children: React.ReactNode }) {
  const [introActive, setIntroActive] = useState(true);
  const [heroReady, setHeroReady] = useState(false);
  const [webglReady, setWebglReady] = useState(false);

  const markWebglReady = useCallback(() => {
    setWebglReady(true);
  }, []);

  const completeIntro = useCallback(() => {
    setIntroActive(false);
    setHeroReady(true);
  }, []);

  useEffect(() => {
    if (window.location.pathname !== "/" && introActive) {
      const id = requestAnimationFrame(() => {
        setIntroActive(false);
        setHeroReady(true);
      });
      return () => cancelAnimationFrame(id);
    }
  }, [introActive]);

  return (
    <MotionConfig reducedMotion="user">
      <LandingIntroContext.Provider
        value={{
          introActive,
          heroReady,
          webglReady,
          markWebglReady,
          completeIntro,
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
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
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
      className={`relative inline-block py-0.5 text-sm font-medium text-ink-secondary transition-colors hover:text-ink ${className}`}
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

  if (href.startsWith("#")) {
    return <a href={href}>{inner}</a>;
  }

  return <Link href={href}>{inner}</Link>;
}
