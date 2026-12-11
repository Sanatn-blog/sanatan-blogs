"use client";

import { useState } from "react";
import Link from "next/link";
import Avatar from "@/components/articles/Avatar";
import FollowButton from "@/components/authors/FollowButton";
import {
  Filters,
  LoadFailed,
  PageTitle,
  textLink,
} from "@/components/dashboard/ui";
import { PeopleSkeleton } from "@/components/dashboard/skeletons";
import { useAuth } from "@/hooks/useAuth";
import { Loading } from "@/components/Bones";
import { useLoad } from "@/hooks/useLoad";
import { useFollow } from "@/hooks/useReaderActions";

interface Person {
  _id: string;
  name: string;
  avatar?: string;
  bio?: string;
}

/** The row stays after unfollowing, so a wrong click can be taken back. */
function PersonRow({
  person,
  followed,
}: {
  person: Person;
  followed: boolean;
}) {
  const { following, busy, toggle } = useFollow(person._id, 0, followed);

  return (
    <li className="flex items-center gap-4 py-4">
      <Avatar name={person.name} src={person.avatar} size={48} />
      <div className="min-w-0 flex-1">
        <Link
          href={`/authors/${person._id}`}
          className="break-words font-semibold text-gray-900 underline-offset-4 hover:text-orange-700 hover:underline"
        >
          {person.name}
        </Link>
        {person.bio && (
          <p className="line-clamp-1 break-words text-sm text-gray-600">
            {person.bio}
          </p>
        )}
      </div>
      <FollowButton
        name={person.name}
        following={following}
        busy={busy}
        onClick={toggle}
      />
    </li>
  );
}

export default function FollowersPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<"followers" | "following">("followers");
  const followers = useLoad<{ followers: Person[] }>(
    `/api/users/${user?._id}/followers`,
  );
  const following = useLoad<{ following: Person[] }>(
    `/api/users/${user?._id}/following`,
  );

  const reload = () => {
    followers.reload();
    following.reload();
  };

  const error = followers.error || following.error;
  const lists = followers.data &&
    following.data && {
      followers: followers.data.followers,
      following: following.data.following,
    };
  const followedIds = new Set(lists?.following.map(({ _id }) => _id));

  return (
    <div className="max-w-3xl">
      <PageTitle title="Followers" />

      <div className="mt-6">
        <Filters
          label="Show"
          options={[
            [
              "followers",
              lists ? `Followers ${lists.followers.length}` : "Followers",
            ],
            [
              "following",
              lists ? `Following ${lists.following.length}` : "Following",
            ],
          ]}
          value={tab}
          onChange={(tab) => {
            setTab(tab);
            // Who was followed or unfollowed here changes the other list.
            reload();
          }}
        />
      </div>

      {error ? (
        <LoadFailed
          message={error}
          retry={reload}
        />
      ) : !lists ? (
        <Loading>
          <PeopleSkeleton />
        </Loading>
      ) : lists[tab].length === 0 ? (
        <p className="mt-6 max-w-prose text-gray-600">
          {tab === "followers" ? (
            "Nobody follows you yet. People can follow you from your articles and your public profile."
          ) : (
            <>
              You do not follow anyone yet.{" "}
              <Link href="/authors" className={textLink}>
                See all authors
              </Link>
            </>
          )}
        </p>
      ) : (
        <ul className="mt-6 divide-y divide-gray-200 border-y border-gray-200">
          {lists[tab].map((person) => (
            <PersonRow
              key={person._id}
              person={person}
              followed={followedIds.has(person._id)}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
