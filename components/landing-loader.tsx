"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { KounttLogo } from "@/components/kountt-logo";
import { KOUNTT_EASE, useLandingIntro } from "@/components/motion/primitives";

export function LandingLoader() {
  const { introActive, webglReady, completeIntro } = useLandingIntro();
  const [minWaitDone, setMinWaitDone] = useState(false);

  useEffect(() => {
    if (!introActive) return;

    const minTimer = window.setTimeout(() => setMinWaitDone(true), 460);
    const safetyTimer = window.setTimeout(() => {
      completeIntro();
    }, 950);

    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(safetyTimer);
    };
  }, [introActive, completeIntro]);

  useEffect(() => {
    if (introActive && minWaitDone && webglReady) {
      const doneTimer = window.setTimeout(() => {
        completeIntro();
      }, 120);
      return () => window.clearTimeout(doneTimer);
    }
  }, [introActive, minWaitDone, webglReady, completeIntro]);

  return (
    <AnimatePresence>
      {introActive && (
        <motion.div
          key="kountt-intro-curtain"
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.56, ease: KOUNTT_EASE }}
          className="fixed inset-0 z-50 flex flex-col bg-canvas text-ink"
          aria-hidden="true"
        >
          <div className="h-[2px] w-full bg-hairline">
            <motion.div
              className="h-full w-full origin-left bg-brand"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: minWaitDone && webglReady ? 1 : 0.88 }}
              transition={{ duration: 0.45, ease: KOUNTT_EASE }}
            />
          </div>

          <div className="flex flex-1 items-center justify-center px-6">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, ease: KOUNTT_EASE }}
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
