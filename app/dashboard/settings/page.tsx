"use client";

import PasswordForm from "@/components/dashboard/settings/PasswordForm";
import PhotoForm from "@/components/dashboard/settings/PhotoForm";
import ProfileForm, {
  type Profile,
} from "@/components/dashboard/settings/ProfileForm";
import UsernameForm from "@/components/dashboard/settings/UsernameForm";
import { LoadFailed, PageTitle, Skeleton } from "@/components/dashboard/ui";
import { useLoad } from "@/hooks/useLoad";

export default function SettingsPage() {
  const { data, error, reload } = useLoad<{ user: Profile }>("/api/profile");

  return (
    <>
      <PageTitle title="Settings" />
      {data?.user.email && (
        <p className="mt-2 break-words text-gray-600">
          Logged in as {data.user.email}
        </p>
      )}
      <div className="mt-8">
        {error ? (
          <LoadFailed message={error} retry={reload} />
        ) : !data ? (
          <Skeleton rows={6} />
        ) : (
          <>
            <PhotoForm />
            <ProfileForm profile={data.user} />
            <UsernameForm />
            <PasswordForm />
          </>
        )}
      </div>
    </>
  );
}
