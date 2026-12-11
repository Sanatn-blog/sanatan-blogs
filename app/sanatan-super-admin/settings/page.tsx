"use client";

import Link from "next/link";
import { Panel, roleNames } from "@/components/admin/ui";
import Avatar from "@/components/articles/Avatar";
import { PasswordFields } from "@/components/dashboard/settings/PasswordForm";
import { PageTitle, secondaryButton } from "@/components/dashboard/ui";
import { useAdmin } from "@/hooks/useAdmin";
import { ADMIN_PATH } from "@/lib/adminSession";

export default function AdminSettingsPage() {
  const { user, logout } = useAdmin();
  if (!user) return null;

  return (
    <>
      <PageTitle title="Settings" />
      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 space-y-6 xl:col-start-2 xl:row-start-1">
          <Panel title="Your account">
            <div className="px-5 pb-5">
              <div className="flex items-center gap-4">
                <Avatar name={user.name} src={user.avatar} size={56} />
                <div className="min-w-0">
                  <p className="font-semibold [overflow-wrap:anywhere]">
                    {user.name}
                  </p>
                  {user.email && (
                    <p className="break-all text-sm text-gray-600">
                      {user.email}
                    </p>
                  )}
                  <p className="text-sm text-gray-600">
                    {roleNames[user.role]}
                  </p>
                </div>
              </div>
              <Link
                href={`${ADMIN_PATH}/users/${user._id}`}
                className={`mt-5 w-full ${secondaryButton}`}
              >
                See your member page
              </Link>
            </div>
          </Panel>
          <Panel title="Session">
            <div className="px-5 pb-5">
              <p className="text-sm text-gray-600">
                You stay logged in to the admin panel for one day. Logging out
                here does not log you out of the website.
              </p>
              <button
                type="button"
                onClick={logout}
                className={`mt-5 w-full ${secondaryButton}`}
              >
                Log out
              </button>
            </div>
          </Panel>
        </div>

        <Panel title="Change password" className="xl:col-start-1 xl:row-start-1">
          <div className="max-w-xl px-5 pb-6">
            <p className="mb-6 text-sm text-gray-600">
              This is also your password on the website.
            </p>
            <PasswordFields admin />
          </div>
        </Panel>
      </div>
    </>
  );
}
