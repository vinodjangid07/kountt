import { KounttLogo } from "@/components/kountt-logo";
import { NavUnderlineLink } from "@/components/motion/primitives";
import { ThemeToggle } from "@/components/theme-toggle";

export function PublicHeader({
  overlay = false,
  compactPadding = false,
  rightContent,
}: {
  overlay?: boolean;
  compactPadding?: boolean;
  rightContent?: React.ReactNode;
}) {
  return (
    <header
      className={
        overlay
          ? "absolute inset-x-0 top-0 z-30 bg-transparent"
          : "w-full bg-transparent"
      }
    >
      <div
        className={`flex h-16 w-full items-center justify-between px-6 sm:px-10 ${
          compactPadding ? "lg:px-12" : "lg:px-14 xl:px-20"
        }`}
      >
        <KounttLogo size="md" href="/" />

        <nav className="flex items-center gap-4 text-sm sm:gap-6">
          {rightContent ?? (
            <>
              <NavUnderlineLink href="/">Back home</NavUnderlineLink>
              <ThemeToggle />
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
