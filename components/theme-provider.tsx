"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { AppMotionProvider } from "@/components/motion/primitives";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      disableTransitionOnChange
    >
      <AppMotionProvider>{children}</AppMotionProvider>
    </NextThemesProvider>
  );
}
