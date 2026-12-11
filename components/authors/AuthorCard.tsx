"use client";

import Link from "next/link";
import Avatar from "@/components/articles/Avatar";
import { useFollow } from "@/hooks/useReaderActions";
import type { Author } from "@/lib/authors";
import AuthorLinks from "./AuthorLinks";
import FollowButton from "./FollowButton";

/** The box about the writer at the end of an article. */
export default function AuthorCard({ author }: { author: Author }) {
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
          <FollowButton
            name={author.name}
            following={following}
            busy={busy}
            onClick={toggle}
          />
        )}
      </div>
      {author.bio && (
        <p className="mt-4 max-w-prose text-gray-700">{author.bio}</p>
      )}
      <AuthorLinks links={author.links} />
    </section>
  );
}
