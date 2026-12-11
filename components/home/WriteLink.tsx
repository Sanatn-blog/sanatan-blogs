"use client";

import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";

interface WriteLinkProps {
  className?: string;
  memberLabel: string;
  guestLabel: string;
}

/** Sends members to the editor and everyone else to registration. */
export default function WriteLink({
  className,
  memberLabel,
  guestLabel,
}: WriteLinkProps) {
  const { user } = useAuth();

  return (
    <Link href={user ? "/write-blog" : "/register"} className={className}>
      {user ? memberLabel : guestLabel}
    </Link>
  );
}
