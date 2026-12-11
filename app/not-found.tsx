import type { Metadata } from "next";
import Link from "next/link";
import SearchForm from "@/components/articles/SearchForm";
import { tiro } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

const links = [
  { name: "Home", href: "/" },
  { name: "All articles", href: "/blogs" },
  { name: "Authors", href: "/authors" },
  { name: "Contact us", href: "/contact" },
];

// Next.js includes this page in every route, so it must not load any data.
export default function NotFound() {
  return (
    <div className={`${tiro.variable} min-h-screen bg-white`}>
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
        <p className="font-semibold text-orange-700">Error 404</p>
        <h1 className="mt-3 text-balance font-display text-4xl leading-[1.15] text-gray-900 sm:text-5xl sm:leading-[1.15]">
          We could not find this page
        </h1>
        <p className="mt-5 max-w-lg text-lg leading-relaxed text-gray-600">
          The link may be wrong, or the page may have been moved or removed.
          Search for an article, or go to one of the pages below.
        </p>

        <SearchForm className="mt-8 max-w-xl" />

        <nav aria-label="Other pages" className="mt-6">
          <ul className="flex flex-wrap gap-x-8 gap-y-1">
            {links.map(({ name, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="inline-flex min-h-11 items-center font-semibold text-orange-700 underline-offset-4 hover:underline"
                >
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>
    </div>
  );
}
