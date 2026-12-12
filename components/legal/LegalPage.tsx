import Link from "next/link";
import { Check } from "lucide-react";
import { tiro } from "@/lib/fonts";

export interface LegalSection {
  id: string;
  title: string;
  content: React.ReactNode;
}

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "long" });

const linkClass =
  "font-semibold text-orange-700 underline-offset-4 hover:underline";

/** Shared look of the terms and the privacy policy. */
export default function LegalPage({
  title,
  intro,
  updated,
  summary,
  sections,
  other,
}: {
  title: string;
  intro: string;
  /** When the text last changed in substance, as YYYY-MM-DD. */
  updated: string;
  /** The main points, in plain words. */
  summary: string[];
  sections: LegalSection[];
  /** The other legal page. */
  other: { href: string; label: string };
}) {
  const contents = (
    <ol className="space-y-1 text-sm">
      {sections.map((section, index) => (
        <li key={section.id}>
          <a
            href={`#${section.id}`}
            className="flex gap-3 rounded-md px-2 py-1.5 text-gray-700 hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-orange-600"
          >
            <span className="w-5 shrink-0 tabular-nums text-gray-500">
              {index + 1}.
            </span>
            {section.title}
          </a>
        </li>
      ))}
    </ol>
  );

  return (
    <div className={`${tiro.variable} min-h-screen bg-white`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="border-b border-gray-200 py-10 sm:py-14 lg:py-16">
          <p className="text-sm font-semibold uppercase tracking-wide text-orange-700">
            Legal
          </p>
          <h1 className="mt-3 font-display text-4xl text-gray-900 sm:text-5xl">
            {title}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-gray-700">
            {intro}
          </p>
          <p className="mt-5 text-sm text-gray-600">
            Last updated{" "}
            <time dateTime={updated}>
              {dateFormat.format(new Date(updated))}
            </time>
          </p>
        </header>

        <div className="grid grid-cols-1 gap-10 py-10 sm:py-12 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-16 lg:py-14">
          <aside>
            <details className="rounded-lg border border-gray-200 lg:hidden">
              <summary className="min-h-12 cursor-pointer px-4 py-3 font-medium text-gray-900 focus-visible:outline-2 focus-visible:outline-orange-600">
                On this page
              </summary>
              <nav aria-label="On this page" className="px-2 pb-3">
                {contents}
              </nav>
            </details>
            <nav
              aria-labelledby="contents-heading"
              className="sticky top-24 hidden lg:block"
            >
              <p
                id="contents-heading"
                className="mb-3 px-2 text-sm font-semibold text-gray-900"
              >
                On this page
              </p>
              {contents}
            </nav>
          </aside>

          <div className="min-w-0 max-w-[43rem]">
            <section
              aria-labelledby="summary"
              className="rounded-lg bg-orange-50 p-6 sm:p-8"
            >
              <h2
                id="summary"
                className="font-display text-2xl text-gray-900"
              >
                In short
              </h2>
              <ul className="mt-4 space-y-3">
                {summary.map((point) => (
                  <li key={point} className="flex gap-3 text-gray-800">
                    <Check
                      className="mt-1 h-4 w-4 shrink-0 text-orange-700"
                      aria-hidden
                    />
                    {point}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-sm text-gray-700">
                This is only a summary. The full text below is what applies.
              </p>
            </section>

            {sections.map((section, index) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-heading`}
                className="scroll-mt-24 border-b border-gray-200 py-10 last:border-0"
              >
                <h2
                  id={`${section.id}-heading`}
                  className="flex gap-3 font-display text-2xl text-gray-900 sm:text-3xl"
                >
                  <span className="tabular-nums text-gray-400">
                    {index + 1}.
                  </span>
                  <span className="sr-only"> </span>
                  {section.title}
                </h2>
                <div className="mt-5 space-y-4 leading-relaxed text-gray-700 [&_a]:font-semibold [&_a]:text-orange-700 [&_a]:underline-offset-4 hover:[&_a]:underline [&_h3]:pt-2 [&_h3]:font-semibold [&_h3]:text-gray-900 [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-gray-900 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ul]:marker:text-gray-400">
                  {section.content}
                </div>
              </section>
            ))}

            <section
              aria-labelledby="questions"
              className="mt-4 rounded-lg border border-gray-200 p-6 sm:p-8"
            >
              <h2
                id="questions"
                className="font-display text-2xl text-gray-900"
              >
                Questions?
              </h2>
              <p className="mt-3 text-gray-700">
                Write to us through the contact page or at{" "}
                <a href="mailto:info@sanatanblogs.com" className={linkClass}>
                  info@sanatanblogs.com
                </a>
                . We reply by email.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="inline-flex min-h-11 items-center justify-center rounded-lg bg-orange-700 px-5 font-semibold text-white transition-colors hover:bg-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
                >
                  Contact us
                </Link>
                <Link
                  href={other.href}
                  className="inline-flex min-h-11 items-center justify-center rounded-lg border border-gray-300 px-5 font-semibold text-gray-800 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
                >
                  {other.label}
                </Link>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
