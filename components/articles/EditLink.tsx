"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { secondaryButton } from "@/components/dashboard/ui";
import { useAuth } from "@/hooks/useAuth";

/**
 * Shown to the article's writer and to admins only. The page is cached for
 * everyone, so who is reading is worked out here, in the browser.
 */
export default function EditLink({
  articleId,
  writerId,
}: {
  articleId: string;
  writerId?: string;
}) {
  const { user } = useAuth();
  const isAdmin = ["admin", "super_admin"].includes(user?.role || "");
  if (!user || (user._id !== writerId && !isAdmin)) return null;

  return (
    <Link
      href={`/write-blog?edit=${articleId}`}
      className={`ml-auto gap-2 ${secondaryButton}`}
    >
      <Pencil className="h-4 w-4" aria-hidden />
      Edit
    </Link>
  );
}
