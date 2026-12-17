"use client";

import dynamic from "next/dynamic";

export const Hero3DKLazy = dynamic(
  () => import("@/components/hero-3d-k").then((m) => m.Hero3DK),
  { ssr: false, loading: () => null }
);
