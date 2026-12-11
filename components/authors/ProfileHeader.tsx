"use client";

import Link from "next/link";
import Avatar from "@/components/articles/Avatar";
import { useFollow } from "@/hooks/useReaderActions";
import type { AuthorProfile } from "@/lib/authors";
import AuthorLinks from "./AuthorLinks";
import FollowButton from "./FollowButton";

/** The top of an author's own page. */
export default function ProfileHeader({ author }: { author: AuthorProfile }) {
  const { busy, isSelf, following, followers, toggle } = useFollow(
    author.id,
    author.followers,
  );

  return (
    <header className="flex flex-col gap-6 sm:flex-row sm:gap-8">
      <Avatar name={author.name} src={author.avatar} size={112} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <h1 className="break-words font-display text-4xl text-gray-900 sm:text-5xl">
            {author.name}
          </h1>
          {isSelf ? (
            <Link
              href="/dashboard/settings"
              className="inline-flex min-h-11 items-center rounded-lg border border-gray-300 px-5 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-100"
            >
              Edit profile
            </Link>
          ) : (
            <FollowButton
              name={author.name}
              following={following}
              busy={busy}
              onClick={toggle}
            />
          )}
        </div>
        <p className="mt-3 tabular-nums text-gray-600">
          <span className="font-medium text-gray-900">
            {followers} {followers === 1 ? "follower" : "followers"}
          </span>
          , member since {author.joined}
        </p>
        {author.location && (
          <p className="mt-1 break-words text-gray-600">{author.location}</p>
        )}
        {author.bio && (
          <p className="mt-4 max-w-prose whitespace-pre-line break-words text-lg leading-relaxed text-gray-800">
            {author.bio}
          </p>
        )}
        {author.expertise.length > 0 && (
          <p className="mt-4 max-w-prose break-words text-gray-700">
            <span className="font-medium text-gray-900">Expertise:</span>{" "}
            {author.expertise.join(", ")}
          </p>
        )}
        {author.achievements.length > 0 && (
          <div className="mt-4 max-w-prose text-gray-700">
            <h2 className="font-medium text-gray-900">Achievements</h2>
            <ul className="mt-1 list-disc space-y-1 pl-5 marker:text-gray-500">
              {author.achievements.map((achievement, index) => (
                <li key={index} className="break-words">
                  {achievement}
                </li>
              ))}
            </ul>
          </div>
        )}
        <AuthorLinks links={author.links} />
      </div>
    </header>
  );
}
