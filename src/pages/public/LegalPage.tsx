import type { ReactNode } from "react";
import { PublicLayout } from "./PublicLayout";

export interface LegalSection {
  heading: string;
  body: ReactNode;
}

/** A legal page: a title, when it last changed, and numbered sections that are easy to scan and link to. */
export function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <PublicLayout>
      <article className="mx-auto max-w-[760px] px-6 pb-24 pt-14">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A4E638]">Legal</p>
        <h1 className="mt-3 text-[34px] font-semibold tracking-tight text-white">{title}</h1>
        <p className="mt-2 text-[13px] text-[#7c8596]">Last updated {updated}</p>
        <div className="mt-8 text-[15px] leading-relaxed text-[#b5bcc8]">{intro}</div>

        <nav aria-label="On this page" className="mt-8 rounded-xl border border-white/[0.08] bg-[#11151b] p-5">
          <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-[#7c8596]">On this page</p>
          <ol className="mt-3 grid gap-x-6 gap-y-1.5 text-[13.5px] sm:grid-cols-2">
            {sections.map((section, index) => (
              <li key={section.heading}>
                <a href={`#section-${index + 1}`} className="text-[#b5bcc8] transition-colors hover:text-white">
                  {index + 1}. {section.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {sections.map((section, index) => (
          <section key={section.heading} id={`section-${index + 1}`} className="mt-10 scroll-mt-20">
            <h2 className="text-[19px] font-semibold tracking-tight text-white">
              {index + 1}. {section.heading}
            </h2>
            <div className="mt-3 flex flex-col gap-3 text-[14.5px] leading-relaxed text-[#b5bcc8] [&_a]:text-white [&_a]:underline [&_a]:underline-offset-2 [&_li]:ml-5 [&_li]:list-disc [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5">
              {section.body}
            </div>
          </section>
        ))}
      </article>
    </PublicLayout>
  );
}
