import Link from "next/link";

export type LogoSize = "xs" | "sm" | "md" | "lg" | "xl";

const SIZE_CLASSES: Record<LogoSize, string> = {
  xs: "text-base",
  sm: "text-lg",
  md: "text-xl",
  lg: "text-2xl",
  xl: "text-3xl",
};

export function KounttLogo({
  size = "md",
  href,
  onClick,
  className = "",
}: {
  size?: LogoSize;
  href?: string;
  onClick?: () => void;
  className?: string;
}) {
  const wordmark = (
    <span
      className={`inline-flex items-baseline select-none font-bold leading-none tracking-[-0.045em] ${SIZE_CLASSES[size]} ${className}`}
    >
      <span className="text-brand">koun</span>
      <span className="tracking-[-0.075em] text-ink">tt</span>
    </span>
  );

  if (href) {
    return (
      <Link href={href} onClick={onClick} className="inline-flex items-center">
        {wordmark}
      </Link>
    );
  }

  return wordmark;
}
