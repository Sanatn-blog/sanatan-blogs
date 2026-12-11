"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth";

const token = () => localStorage.getItem("accessToken");

/** Sends a POST that flips something for the reader, or sends guests to log in. */
function useToggle() {
  const { user } = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const send = async <T>(
    url: string,
    failed: string,
    body?: object,
  ): Promise<T | null> => {
    if (!user || !token()) {
      router.push("/login");
      return null;
    }
    setBusy(true);
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token()}`,
          ...(body && { "Content-Type": "application/json" }),
        },
        body: body && JSON.stringify(body),
      });
      if (response.status === 401) {
        router.push("/login");
        return null;
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      return data;
    } catch (error) {
      console.error(failed, error);
      toast.error(`${failed} Please try again.`);
      return null;
    } finally {
      setBusy(false);
    }
  };

  return { user, busy, send };
}

export function useLike(articleId: string, likes: string[]) {
  const { user, busy, send } = useToggle();
  // What the server said after a click; until then, what the page loaded with.
  const [result, setResult] = useState<{ liked: boolean; likesCount: number }>();

  return {
    busy,
    liked: result?.liked ?? (!!user && likes.includes(user._id)),
    count: result?.likesCount ?? likes.length,
    toggle: async () => {
      const data = await send<{ liked: boolean; likesCount: number }>(
        `/api/blogs/${articleId}/like`,
        "Could not save your like.",
      );
      if (data) setResult(data);
    },
  };
}

/** Pass `initial` where it is known already, to save a request. */
export function useBookmark(articleId: string, initial?: boolean) {
  const { user, busy, send } = useToggle();
  const [saved, setSaved] = useState(initial ?? false);
  const userId = user?._id;

  useEffect(() => {
    if (initial !== undefined) return;
    if (!userId) {
      setSaved(false);
      return;
    }
    const controller = new AbortController();
    fetch(`/api/blogs/${articleId}/bookmark`, {
      headers: { Authorization: `Bearer ${token()}` },
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => data && setSaved(data.bookmarked))
      .catch(() => {});
    return () => controller.abort();
  }, [articleId, userId, initial]);

  return {
    busy,
    saved,
    toggle: async () => {
      const data = await send<{ bookmarked: boolean }>(
        `/api/blogs/${articleId}/bookmark`,
        "Could not save this article.",
      );
      if (data) setSaved(data.bookmarked);
    },
  };
}

/** Pass `initial` where it is known already, to save a request. */
export function useFollow(
  authorId: string,
  initialFollowers: number,
  initial?: boolean,
) {
  const { user, busy, send } = useToggle();
  const [following, setFollowing] = useState(initial ?? false);
  const [followers, setFollowers] = useState(initialFollowers);
  const userId = user?._id;
  const isSelf = userId === authorId;

  useEffect(() => {
    if (initial !== undefined) return;
    if (!userId || isSelf) {
      setFollowing(false);
      return;
    }
    const controller = new AbortController();
    fetch(`/api/users/follow?userId=${authorId}`, {
      headers: { Authorization: `Bearer ${token()}` },
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => data && setFollowing(data.isFollowing))
      .catch(() => {});
    return () => controller.abort();
  }, [authorId, userId, isSelf, initial]);

  return {
    busy,
    isSelf,
    following,
    followers,
    toggle: async () => {
      const data = await send<{ isFollowing: boolean; followersCount: number }>(
        "/api/users/follow",
        "Could not update who you follow.",
        { targetUserId: authorId },
      );
      if (data) {
        setFollowing(data.isFollowing);
        setFollowers(data.followersCount);
      }
    },
  };
}
