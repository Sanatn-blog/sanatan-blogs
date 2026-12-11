"use client";

import PasswordForm from "@/components/dashboard/settings/PasswordForm";
import { PageTitle } from "@/components/dashboard/ui";

export default function AdminSettingsPage() {
  return (
    <>
      <PageTitle title="Settings" />
      <div className="mt-8">
        <PasswordForm admin />
      </div>
    </>
  );
}
