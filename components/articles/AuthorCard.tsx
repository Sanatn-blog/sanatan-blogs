"use client";

import Link from "next/link";
import { useFollow } from "@/hooks/useReaderActions";
import type { ArticleAuthor } from "@/lib/articles";
import Avatar from "./Avatar";

export default function AuthorCard({ author }: { author: ArticleAuthor }) {
  const { busy, isSelf, following, followers, toggle } = useFollow(
    author.id,
    author.followers,
  );

  return (
    <section aria-labelledby="author" className="border-y border-gray-200 py-8">
      <div className="flex flex-wrap items-center gap-4">
        <Avatar name={author.name} src={author.avatar} size={64} />
        <div className="min-w-0 flex-1">
          <h2 id="author" className="font-display text-2xl text-gray-900">
            <Link
              href={`/authors/${author.id}`}
              className="underline-offset-4 hover:underline"
            >
              {author.name}
            </Link>
          </h2>
          <p className="mt-0.5 text-sm tabular-nums text-gray-600">
            {followers} {followers === 1 ? "follower" : "followers"}
          </p>
        </div>
        {!isSelf && (
          <button
            type="button"
            onClick={toggle}
            disabled={busy}
            aria-pressed={following}
            aria-label={`Follow ${author.name}`}
            className={`min-h-11 rounded-lg px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 disabled:opacity-60 ${
              following
                ? "border border-gray-300 text-gray-800 hover:bg-gray-100"
                : "bg-orange-700 text-white hover:bg-orange-800"
            }`}
          >
            {following ? "Following" : "Follow"}
          </button>
        )}
      </div>
      {author.bio && (
        <p className="mt-4 max-w-prose text-gray-700">{author.bio}</p>
      )}
      {author.links.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          {author.links.map(({ name, url }) => (
            <li key={name}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer nofollow ugc"
                className="inline-block py-1 font-medium text-orange-700 underline-offset-4 hover:underline"
              >
                {name}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
