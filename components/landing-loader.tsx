"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { KounttLogo } from "@/components/kountt-logo";
import { KOUNTT_EASE, useLandingIntro } from "@/components/motion/primitives";

const CURTAIN_EASE = [0.76, 0, 0.24, 1] as const;

export function LandingLoader() {
  const { introPhase, webglReady, beginLift, finishIntro } = useLandingIntro();
  const [minWaitDone, setMinWaitDone] = useState(false);

  // lock scroll while curtain is active
  useEffect(() => {
    if (introPhase === "ready") return;

    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevOverscroll = html.style.overscrollBehaviorY;

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    html.style.overscrollBehaviorY = "none";

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      html.style.overscrollBehaviorY = prevOverscroll;
    };
  }, [introPhase]);

  useEffect(() => {
    if (introPhase !== "loading") return;

    const minTimer = window.setTimeout(() => setMinWaitDone(true), 440);
    const safetyTimer = window.setTimeout(() => {
      beginLift();
    }, 1150);

    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(safetyTimer);
    };
  }, [introPhase, beginLift]);

  useEffect(() => {
    if (introPhase === "loading" && minWaitDone && webglReady) {
      const doneTimer = window.setTimeout(() => {
        beginLift();
      }, 100);
      return () => window.clearTimeout(doneTimer);
    }
  }, [introPhase, minWaitDone, webglReady, beginLift]);

  return (
    <AnimatePresence onExitComplete={finishIntro}>
      {introPhase === "loading" && (
        <motion.div
          key="kountt-intro-curtain"
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.56, ease: CURTAIN_EASE }}
          className="fixed inset-0 z-50 flex touch-none flex-col bg-canvas text-ink select-none"
          aria-hidden="true"
        >
          <div className="h-[2px] w-full bg-hairline">
            <motion.div
              className="h-full w-full origin-left bg-brand"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: minWaitDone && webglReady ? 1 : 0.88 }}
              transition={{ duration: 0.42, ease: KOUNTT_EASE }}
            />
          </div>

          <div className="flex flex-1 items-center justify-center px-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.36, ease: KOUNTT_EASE }}
              className="flex flex-col items-center gap-4"
            >
              <KounttLogo size="xl" />
              <div className="h-px w-10 bg-brand" />
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
