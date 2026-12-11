"use client";

import { useState } from "react";
import Field from "@/components/auth/Field";
import { useAuth } from "@/hooks/useAuth";
import { callApi } from "@/lib/callApi";
import { primaryButton } from "../ui";
import { Section, StatusText, type Status } from "./Section";

export default function UsernameForm() {
  const { user, updateUser } = useAuth();
  const current = user?.username || "";
  const [username, setUsername] = useState(current);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<Status>();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    // Saved in lowercase, and the login form compares it as typed.
    const value = username.trim().toLowerCase();
    if (!/^[a-z0-9_-]{3,30}$/.test(value)) {
      setError(
        "Use 3 to 30 letters, numbers, hyphens or underscores, without spaces.",
      );
      return;
    }
    if (value === current) {
      setError("This is your username already.");
      return;
    }
    setSaving(true);
    setError("");
    setStatus(undefined);
    try {
      await callApi("/api/profile/change-username", "POST", {
        newUsername: value,
      });
      updateUser({ username: value });
      setUsername(value);
      setStatus({ ok: true, text: `You can now log in as ${value}.` });
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Section
      id="username-title"
      title="Username"
      text="You can log in with it instead of your email."
    >
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field
          id="username"
          label="Username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={30}
          value={username}
          onChange={(value) => {
            setUsername(value);
            setError("");
            setStatus(undefined);
          }}
          error={error}
          hint="Saved in lowercase."
        />
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="submit" disabled={saving} className={primaryButton}>
            {saving ? "Saving..." : "Change username"}
          </button>
          <StatusText status={status} />
        </div>
      </form>
    </Section>
  );
}
