"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth";

interface LikeButtonProps {
  articleId: string;
  title: string;
  likes: string[];
}

export default function LikeButton({
  articleId,
  title,
  likes,
}: LikeButtonProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  // What the server said after a click; until then, what the page loaded with.
  const [result, setResult] = useState<{ liked: boolean; count: number }>();

  const liked = result?.liked ?? (!!user && likes.includes(user._id));
  const count = result?.count ?? likes.length;

  const toggle = async () => {
    const token = localStorage.getItem("accessToken");
    if (!user || !token) {
      router.push("/login");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch(`/api/blogs/${articleId}/like`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.status === 401) {
        router.push("/login");
        return;
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setResult({ liked: data.liked, count: data.likesCount });
    } catch (error) {
      console.error("Like error:", error);
      toast.error("Could not save your like. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={liked}
      aria-label={`Like ${title}, ${count} ${count === 1 ? "like" : "likes"}`}
      className={`relative z-10 -ml-2 inline-flex min-h-10 items-center gap-1.5 rounded-md px-2 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-orange-600 disabled:opacity-60 ${
        liked ? "text-red-700" : ""
      }`}
    >
      <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} aria-hidden />
      <span className="tabular-nums">{count}</span>
    </button>
  );
}
