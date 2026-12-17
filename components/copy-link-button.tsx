"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyLinkButton({
  path,
  label = "Copy link",
  showIcon = true,
}: {
  path: string;
  label?: string;
  showIcon?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const url = path.startsWith("http") ? path : `${window.location.origin}${path}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="btn-secondary inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium"
    >
      {copied ? (
        <>
          {showIcon && <Check className="h-3.5 w-3.5 text-success" />}
          <span className="text-success">Copied</span>
        </>
      ) : (
        <>
          {showIcon && <Copy className="h-3.5 w-3.5 text-ink-secondary" />}
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
