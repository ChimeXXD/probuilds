import Link from "next/link";
import { ButtonLabel, buttonClass } from "./Button";

// The way a library asks for something (D-135): a surface panel with a heading and a line, and one secondary button
// with an arrow; stacked on phone, in one row from tablet. Faces asks for a face (Figma's "Who should we make next?");
// Builds asks for a build with the same panel, in place of the dashed "Submit a build" tile Chime asked to remove
// (29 Nov: "it doesn't look good anywhere on this site").
export function PromptPanel({
  id,
  title,
  line,
  href,
  action,
  testId,
}: {
  id: string;
  title: string;
  line: string;
  href: string;
  action: string;
  testId: string;
}) {
  return (
    <section data-flip={id} aria-labelledby={`${id}-title`} className="flex flex-col gap-3.5 rounded-lg bg-bg-surface p-5 tablet:flex-row tablet:items-center tablet:gap-6">
      <div className="flex flex-col gap-1 tablet:min-w-0 tablet:flex-1">
        <h2 id={`${id}-title`} className="type-h4 text-text-primary">
          {title}
        </h2>
        <p className="type-body text-text-secondary">{line}</p>
      </div>
      <Link href={href} data-testid={testId} className={buttonClass("secondary", "w-full shrink-0 tablet:w-60", "large", "surface")}>
        <ButtonLabel icon="arrow-right">{action}</ButtonLabel>
      </Link>
    </section>
  );
}
