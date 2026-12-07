import { Link } from "react-router-dom";
import type { LegalNavLink, LegalSectionContent } from "../types/legal.types";

interface LegalSidebarProps {
  sections: readonly LegalSectionContent[];
  activeId: string;
  relatedLinks: readonly LegalNavLink[];
}

function SidebarLinks({ sections, activeId, relatedLinks }: LegalSidebarProps) {
  return (
    <>
      <ol className="space-y-1 text-sm">
        {sections.map((section) => {
          const isActive = section.id === activeId;
          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                aria-current={isActive ? "location" : undefined}
                className={`block rounded-md border-l-2 px-3 py-1.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand ${
                  isActive
                    ? "border-brand bg-brand-tint font-medium text-brand"
                    : "border-transparent text-ink-muted hover:text-brand"
                }`}
              >
                {section.number}. {section.title}
              </a>
            </li>
          );
        })}
      </ol>
      {relatedLinks.length > 0 && (
        <div className="mt-6 border-t border-line pt-4">
          <p className="mb-2 text-sm font-semibold text-ink">
            Related policies
          </p>
          <ul className="space-y-1 text-sm">
            {relatedLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="text-brand underline underline-offset-2 hover:text-brand-dark"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

export function LegalSidebar(props: LegalSidebarProps) {
  return (
    <>
      <details className="mb-8 rounded-lg border border-line bg-surface p-4 lg:hidden">
        <summary className="cursor-pointer text-sm font-semibold text-ink">
          Table of contents
        </summary>
        <nav aria-label="Table of contents" className="mt-4">
          <SidebarLinks {...props} />
        </nav>
      </details>

      <nav
        aria-label="Table of contents"
        className="sticky top-24 hidden max-h-[calc(100vh-8rem)] overflow-y-auto pr-2 lg:block"
      >
        <p className="mb-3 text-sm font-semibold text-ink">Table of contents</p>
        <SidebarLinks {...props} />
      </nav>
    </>
  );
}
