"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { useIconHover } from "@animateicons/react";
import { MoonIcon, SunIcon } from "@animateicons/react/lucide";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { ref, triggerProps } = useIconHover();

  useEffect(() => {
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      {...triggerProps}
      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-hairline bg-surface text-ink-secondary transition hover:bg-surface-subtle hover:text-ink"
    >
      {isDark ? (
        <SunIcon ref={ref} size={15} />
      ) : (
        <MoonIcon ref={ref} size={15} />
      )}
    </button>
  );
}
