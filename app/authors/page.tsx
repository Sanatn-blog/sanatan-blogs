import type { Metadata } from "next";
import Link from "next/link";
import Avatar from "@/components/articles/Avatar";
import { getAuthors } from "@/lib/authors";
import { tiro } from "@/lib/fonts";
import { keepLastGoodPage } from "@/lib/publicCache";

export const metadata: Metadata = {
  title: "Authors",
  description:
    "The people who write for Sanatan Blogs, and their articles on the Vedas, Upanishads, Ramayan and yoga.",
  alternates: { canonical: "/authors" },
};

// Served ready-made; edits show at once through refreshPublicPages.
export const revalidate = 300;

const textLink =
  "font-semibold text-orange-700 underline-offset-4 hover:underline";

const isHindi = (text: string) => /\p{Script=Devanagari}/u.test(text);

export default async function AuthorsPage() {
  const authors = await getAuthors();
  if (!authors) keepLastGoodPage("Author list");

  return (
    <div className={`${tiro.variable} min-h-screen bg-white`}>
      <div className="mx-auto max-w-5xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <h1 className="font-display text-4xl text-gray-900 sm:text-5xl">
          Authors
        </h1>
        <p className="mt-3 max-w-lg text-lg text-gray-600">
          The people who write for Sanatan Blogs, with their latest articles.
        </p>

        {authors && authors.length > 0 ? (
          <ul className="mt-10 divide-y divide-gray-200 border-y border-gray-200">
            {authors.map((author) => (
              <li
                key={author.id}
                className="grid gap-x-10 gap-y-4 py-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
              >
                <div className="flex gap-4">
                  <Avatar name={author.name} src={author.avatar} size={64} />
                  <div className="min-w-0">
                    <h2 className="break-words font-display text-2xl text-gray-900">
                      <Link
                        href={`/authors/${author.id}`}
                        className="underline-offset-4 hover:text-orange-700 hover:underline"
                      >
                        {author.name}
                      </Link>
                    </h2>
                    <p className="mt-0.5 text-sm tabular-nums text-gray-600">
                      {author.articles}{" "}
                      {author.articles === 1 ? "article" : "articles"},{" "}
                      {author.followers}{" "}
                      {author.followers === 1 ? "follower" : "followers"}
                    </p>
                    {author.bio && (
                      <p className="mt-2 line-clamp-2 break-words text-gray-700">
                        {author.bio}
                      </p>
                    )}
                  </div>
                </div>
                <div className="pl-20 md:pl-0">
                  <p className="text-sm text-gray-600">Latest article</p>
                  <Link
                    href={`/blogs/${author.latest.id}`}
                    lang={isHindi(author.latest.title) ? "hi" : undefined}
                    className="mt-1 line-clamp-2 text-pretty font-display text-lg leading-snug text-gray-900 underline-offset-4 hover:text-orange-700 hover:underline"
                  >
                    {author.latest.title}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="py-16">
            <h2 className="font-display text-3xl text-gray-900">
              {authors ? "No authors yet" : "Authors did not load"}
            </h2>
            <p className="mt-3 max-w-lg text-gray-600">
              {authors ? (
                "Nobody has published an article yet."
              ) : (
                <>
                  We could not reach the library just now.{" "}
                  {/* A plain link, so the retry is a full page load. */}
                  {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                  <a href="/authors" className={textLink}>
                    Try again
                  </a>
                </>
              )}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
