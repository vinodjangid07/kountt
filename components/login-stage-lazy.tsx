"use client";

import dynamic from "next/dynamic";

export const LoginChromeStageLazy = dynamic(
  () => import("@/components/login-stage").then((m) => m.LoginChromeStage),
  { ssr: false, loading: () => null }
);
