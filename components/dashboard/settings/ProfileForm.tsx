"use client";

import { useState } from "react";
import Field, { controlClass } from "@/components/auth/Field";
import { useAuth } from "@/hooks/useAuth";
import { callApi } from "@/lib/callApi";
import { SOCIAL_LINKS, socialUrl } from "@/lib/socialLinks";
import { primaryButton } from "../ui";
import { Section, StatusText, type Status } from "./Section";

export interface Profile {
  name: string;
  email?: string;
  bio?: string;
  location?: string;
  expertise?: string[];
  achievements?: string[];
  socialLinks?: Record<string, string | undefined>;
}

interface TextAreaProps {
  id: string;
  label: string;
  value: string;
  rows: number;
  maxLength?: number;
  hint?: string;
  error?: string;
  onChange: (value: string) => void;
}

function TextArea({
  id,
  label,
  hint,
  error,
  onChange,
  ...input
}: TextAreaProps) {
  const note = error || hint;
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-gray-900"
      >
        {label}
      </label>
      <textarea
        {...input}
        id={id}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={!!error}
        aria-describedby={note ? `${id}-note` : undefined}
        className={`${controlClass(!!error)} block resize-y py-3 text-base`}
      />
      {note && (
        <p
          id={`${id}-note`}
          role={error ? "alert" : undefined}
          className={`mt-1.5 text-sm ${error ? "text-red-700" : "text-gray-600"}`}
        >
          {note}
        </p>
      )}
    </div>
  );
}

const lines = (text: string) => [
  ...new Set(
    text
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
  ),
];

const tooLong = (text: string, limit: number) =>
  lines(text).some((line) => line.length > limit);

/** What the public profile shows. */
export default function ProfileForm({ profile }: { profile: Profile }) {
  const { updateUser } = useAuth();
  const [values, setValues] = useState<Record<string, string>>(() => ({
    name: profile.name,
    bio: profile.bio || "",
    location: profile.location || "",
    expertise: (profile.expertise || []).join("\n"),
    achievements: (profile.achievements || []).join("\n"),
    ...Object.fromEntries(
      SOCIAL_LINKS.map(({ field }) => [
        field,
        profile.socialLinks?.[field] || "",
      ]),
    ),
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<Status>();

  const bind = (id: string) => ({
    id,
    value: values[id],
    error: errors[id],
    onChange: (value: string) => {
      setValues((values) => ({ ...values, [id]: value }));
      setErrors((errors) => ({ ...errors, [id]: "" }));
      setStatus(undefined);
    },
  });

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setStatus(undefined);

    const found: Record<string, string> = {};
    if (values.name.trim().length < 2) found.name = "Enter your name.";
    if (tooLong(values.expertise, 50)) {
      found.expertise = "Keep each line within 50 characters.";
    }
    if (tooLong(values.achievements, 200)) {
      found.achievements = "Keep each line within 200 characters.";
    }
    // Keeps links this form has no field for.
    const socialLinks = { ...profile.socialLinks };
    for (const link of SOCIAL_LINKS) {
      const value = values[link.field];
      const url = socialUrl(link, value);
      if (value.trim() && !url) {
        found[link.field] =
          `This is not a ${link.name} link. It should look like ${link.example}`;
      }
      socialLinks[link.field] = url || "";
    }
    setErrors(found);
    const [first] = Object.keys(found);
    if (first) {
      document.getElementById(first)?.focus();
      return;
    }

    setSaving(true);
    try {
      const name = values.name.trim();
      await callApi("/api/profile", "PUT", {
        name,
        bio: values.bio,
        location: values.location,
        expertise: lines(values.expertise),
        achievements: lines(values.achievements),
        socialLinks,
      });
      updateUser({ name });
      setStatus({ ok: true, text: "Profile saved." });
    } catch (error) {
      setStatus({ ok: false, text: (error as Error).message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Section
      id="profile-title"
      title="Profile"
      text="Shown on your public profile and with your articles."
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field {...bind("name")} label="Name" autoComplete="name" maxLength={50} />
        <TextArea
          {...bind("bio")}
          label="About you"
          rows={4}
          maxLength={500}
          hint={`${values.bio.length} / 500`}
        />
        <Field
          {...bind("location")}
          label="Location"
          placeholder="City, state"
          maxLength={100}
        />
        <TextArea
          {...bind("expertise")}
          label="Expertise"
          rows={3}
          hint="One on each line, for example: Vedic Sanskrit"
        />
        <TextArea
          {...bind("achievements")}
          label="Achievements"
          rows={3}
          hint="One on each line"
        />

        <fieldset className="border-t border-gray-200 pt-6">
          <legend className="sr-only">Links</legend>
          <h3 aria-hidden className="font-semibold text-gray-900">
            Links
          </h3>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            {SOCIAL_LINKS.map(({ field, name, example }) => (
              <Field
                key={field}
                {...bind(field)}
                label={name}
                type="url"
                inputMode="url"
                autoCapitalize="none"
                spellCheck={false}
                placeholder={example}
              />
            ))}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="submit" disabled={saving} className={primaryButton}>
            {saving ? "Saving..." : "Save profile"}
          </button>
          <StatusText status={status} />
        </div>
      </form>
    </Section>
  );
}
