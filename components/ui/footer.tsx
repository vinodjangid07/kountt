import Link from "next/link";
import { KounttLogo } from "@/components/kountt-logo";

export function SiteFooter({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <footer className="border-t border-hairline bg-canvas">
        <div className="mx-auto flex max-w-xl flex-wrap items-center justify-between gap-3 px-6 py-6 text-xs text-ink-secondary">
          <div className="flex items-center gap-4">
            <KounttLogo size="sm" href="/" />
            <div className="flex items-center gap-3 text-ink-muted">
              <Link href="/privacy" className="transition hover:text-ink">
                Privacy
              </Link>
              <Link href="/terms" className="transition hover:text-ink">
                Terms
              </Link>
            </div>
          </div>

          <p>
            Designed &amp; built by{" "}
            <a
              href="https://vinodjangid.site"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-ink underline underline-offset-4 transition hover:text-brand"
            >
              Vinod Jangid
            </a>
          </p>
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-hairline bg-canvas">
      <div className="w-full px-6 py-14 sm:px-10 lg:px-14 xl:px-20">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <KounttLogo size="md" href="/" />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-secondary">
              Event registration, UPI verification, and gate QR check-in built
              for college clubs and organizers.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-6 md:justify-items-end">
            <div>
              <p className="text-xs font-medium text-ink">Product</p>
              <ul className="mt-3 space-y-2.5 text-sm text-ink-secondary">
                <li>
                  <Link href="/#workflow" className="transition hover:text-ink">
                    How it works
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#architecture"
                    className="transition hover:text-ink"
                  >
                    Security
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="transition hover:text-ink">
                    Workspace login
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-xs font-medium text-ink">Legal</p>
              <ul className="mt-3 space-y-2.5 text-sm text-ink-secondary">
                <li>
                  <Link href="/privacy" className="transition hover:text-ink">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="transition hover:text-ink">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6 text-xs text-ink-secondary">
          <p>© 2026 Kountt. All rights reserved.</p>
          <p>
            Designed &amp; built by{" "}
            <a
              href="https://vinodjangid.site"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-ink underline underline-offset-4 transition hover:text-brand"
            >
              Vinod Jangid
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
