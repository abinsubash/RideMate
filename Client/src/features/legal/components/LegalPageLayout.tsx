import { useEffect, useState } from "react";
import Footer from "../../../components/layout/PublicFooter";
import Navbar from "../../../components/layout/PublicNavbar";
import type { LegalDocument, LegalNavLink } from "../types/legal.types";
import { LegalSection } from "./LegalSection";
import { LegalSidebar } from "./LegalSidebar";

interface LegalPageLayoutProps {
  document: LegalDocument;
  relatedLinks: readonly LegalNavLink[];
}

export function LegalPageLayout({
  document: legalDocument,
  relatedLinks,
}: LegalPageLayoutProps) {
  const [activeId, setActiveId] = useState(legalDocument.sections[0]?.id ?? "");
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const elements = legalDocument.sections
      .map((section) => window.document.getElementById(section.id))
      .filter((element): element is HTMLElement => element !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-96px 0px -65% 0px" },
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [legalDocument.sections]);

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const previousTitle = window.document.title;
    window.document.title = `${legalDocument.title} | RideMate`;
    return () => {
      window.document.title = previousTitle;
    };
  }, [legalDocument.title]);

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Navbar />

      <main className="flex-1">
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <header className="mb-10 max-w-3xl">
            <h1 className="text-3xl font-bold text-ink sm:text-4xl">
              {legalDocument.title}
            </h1>
            {legalDocument.introduction && (
              <p className="mt-4 leading-7 text-ink-muted">
                {legalDocument.introduction}
              </p>
            )}
            <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink-muted">
              <div className="flex gap-1">
                <dt className="font-medium text-ink">Effective date:</dt>
                <dd>{legalDocument.effectiveDate}</dd>
              </div>
              <div className="flex gap-1">
                <dt className="font-medium text-ink">Last updated:</dt>
                <dd>{legalDocument.lastUpdated}</dd>
              </div>
            </dl>
            <p
              role="note"
              className="mt-5 rounded-md border-l-4 border-amber-brand bg-amber-tint px-4 py-3 text-sm leading-6 text-ink"
            >
              {legalDocument.draftNotice}
            </p>
          </header>

          <div className="lg:grid lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-12">
            <aside>
              <LegalSidebar
                sections={legalDocument.sections}
                activeId={activeId}
                relatedLinks={relatedLinks}
              />
            </aside>

            <article id="legal-page-top" className="max-w-3xl space-y-10">
              {legalDocument.sections.map((section) => (
                <LegalSection key={section.id} section={section} />
              ))}
            </article>
          </div>
        </div>
      </main>

      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-6 right-6 rounded-full bg-driver-teal px-4 py-2 text-sm font-medium text-white shadow-md hover:bg-driver-teal-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Back to top
        </button>
      )}

      <Footer />
    </div>
  );
}
