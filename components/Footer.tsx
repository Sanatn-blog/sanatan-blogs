import Link from "next/link";
import { BookOpen } from "lucide-react";
import { tiro } from "@/lib/fonts";
import NewsletterForm from "./NewsletterForm";

const groups = [
  {
    heading: "Read",
    links: [
      ["Articles", "/blogs"],
      ["Authors", "/authors"],
      ["About", "/about"],
    ],
  },
  {
    heading: "Take part",
    links: [
      ["Write an article", "/write-blog"],
      ["Dashboard", "/dashboard"],
      ["Donate", "/donate"],
    ],
  },
  {
    heading: "Help",
    links: [
      ["Contact", "/contact"],
      ["Privacy policy", "/privacy"],
      ["Terms of service", "/terms"],
    ],
  },
];

const focus =
  "rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300";

export default function Footer() {
  return (
    <footer className={`${tiro.variable} bg-[#2a0a03] text-orange-100`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <section
          aria-labelledby="newsletter"
          className="grid gap-x-16 gap-y-6 py-12 lg:grid-cols-2 lg:items-center"
        >
          <div>
            <h2 id="newsletter" className="font-display text-3xl text-white">
              Get new articles by email
            </h2>
            <p className="mt-2">
              To stop the emails,{" "}
              <Link
                href="/contact"
                className={`underline underline-offset-4 hover:text-white ${focus}`}
              >
                write to us
              </Link>{" "}
              at any time.
            </p>
          </div>
          <NewsletterForm />
        </section>

        <div className="grid gap-x-16 gap-y-10 border-t border-white/15 py-12 lg:grid-cols-2">
          <div>
            <Link href="/" className={`inline-flex items-center gap-3 ${focus}`}>
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-600">
                <BookOpen className="h-5 w-5 text-white" aria-hidden />
              </span>
              <span className="text-xl font-bold text-white">सनातन Blogs</span>
            </Link>
            <p className="mt-4 max-w-sm leading-relaxed">
              Articles on Sanatan Dharma, the Vedas, yoga and daily life, in
              Hindi and English.
            </p>
          </div>
          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3"
          >
            {groups.map(({ heading, links }) => (
              <div key={heading}>
                <h2 className="font-semibold text-white">{heading}</h2>
                <ul className="mt-2">
                  {links.map(([name, href]) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className={`inline-flex min-h-11 items-center underline-offset-4 hover:text-white hover:underline sm:min-h-9 ${focus}`}
                      >
                        {name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-8 border-t border-white/15 py-4 text-sm">
          <p suppressHydrationWarning>
            © {new Date().getFullYear()} Sanatan Blogs
          </p>
          <a
            href="#top"
            className={`inline-flex min-h-11 items-center underline-offset-4 hover:text-white hover:underline ${focus}`}
          >
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
