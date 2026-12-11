"use client";

import Link from "next/link";
import PasswordForm from "@/components/dashboard/settings/PasswordForm";
import { PageTitle, textLink } from "@/components/dashboard/ui";

export default function AdminSettingsPage() {
  return (
    <>
      <PageTitle title="Settings" />
      <p className="mb-8 mt-2 text-gray-600">
        Your name, photo and username are in{" "}
        <Link href="/dashboard/settings" className={textLink}>
          your profile settings
        </Link>
        .
      </p>
      <PasswordForm />
    </>
  );
}
