import { PublicHeader } from "@/components/ui/site-header";
import { SiteFooter } from "@/components/ui/footer";
import { RevealGroup, RevealItem } from "@/components/motion/primitives";

export interface LegalSection {
  heading: string;
  body: React.ReactNode;
}

export function LegalPageLayout({
  title,
  effectiveDate,
  sections,
}: {
  title: string;
  effectiveDate: string;
  sections: LegalSection[];
}) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <PublicHeader />

      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12 sm:py-16">
        <RevealGroup>
          <RevealItem>
            <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 text-sm text-ink-muted">
              Effective date: {effectiveDate}
            </p>
          </RevealItem>

          <RevealItem>
            <div className="mt-10 space-y-8 border-t border-hairline pt-8 text-[15px] leading-relaxed text-ink-secondary">
              {sections.map((section) => (
                <section key={section.heading} className="space-y-2.5">
                  <h2 className="text-base font-semibold text-ink">
                    {section.heading}
                  </h2>
                  <p>{section.body}</p>
                </section>
              ))}
            </div>
          </RevealItem>
        </RevealGroup>
      </main>

      <SiteFooter />
    </div>
  );
}
