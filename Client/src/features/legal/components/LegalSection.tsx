import { Link } from "react-router-dom";
import type { LegalBlock, LegalSectionContent } from "../types/legal.types";

interface LegalSectionProps {
  section: LegalSectionContent;
}

function renderBlock(block: LegalBlock, index: number) {
  switch (block.type) {
    case "paragraph":
      return (
        <p key={index} className="leading-7 text-ink-muted">
          {block.text}
        </p>
      );
    case "list":
      return (
        <ul
          key={index}
          className="list-disc space-y-2 pl-6 leading-7 text-ink-muted marker:text-brand"
        >
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case "note":
      return (
        <p
          key={index}
          role="note"
          className="rounded-md border-l-4 border-amber-brand bg-amber-tint px-4 py-3 text-sm leading-6 text-ink"
        >
          {block.text}
        </p>
      );
    case "heading":
      return (
        <h3 key={index} className="pt-2 text-lg font-semibold text-ink">
          {block.text}
        </h3>
      );
    case "link-paragraph":
      return (
        <p key={index} className="leading-7 text-ink-muted">
          {block.before}
          <Link
            to={block.to}
            className="font-medium text-brand underline underline-offset-2 hover:text-brand-dark focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand"
          >
            {block.linkText}
          </Link>
          {block.after}
        </p>
      );
  }
}

export function LegalSection({ section }: LegalSectionProps) {
  const headingId = `${section.id}-heading`;

  return (
    <section
      id={section.id}
      aria-labelledby={headingId}
      className="scroll-mt-24"
    >
      <h2
        id={headingId}
        className="mb-4 text-xl font-semibold text-ink sm:text-2xl"
      >
        {section.number}. {section.title}
      </h2>
      <div className="space-y-4">{section.blocks.map(renderBlock)}</div>
    </section>
  );
}
