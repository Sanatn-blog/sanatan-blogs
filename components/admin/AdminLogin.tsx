"use client";

import { useState } from "react";
import { BookOpen } from "lucide-react";
import { FormError, SubmitButton } from "@/components/auth/AuthShell";
import Field from "@/components/auth/Field";
import { useAdmin } from "@/hooks/useAdmin";

export default function AdminLogin() {
  const { login, failed } = useAdmin();
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(
    failed ? "We could not check your session. Reload the page, or log in." : "",
  );

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const problem = await login(emailOrUsername, password);
    // On success the panel replaces this form.
    if (problem) {
      setError(problem);
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#2a0a03] px-4 py-10">
      <div className="w-full max-w-md rounded-xl bg-white p-6 sm:p-10">
        <div className="flex items-center gap-3 font-bold">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-600">
            <BookOpen className="h-5 w-5 text-white" aria-hidden />
          </span>
          सनातन Blogs
        </div>
        <h1 className="mt-8 font-display text-4xl">Admin login</h1>
        <p className="mb-8 mt-2 text-gray-600">
          Only for admins. It is separate from the login on the website.
        </p>
        {error && <FormError>{error}</FormError>}
        <form onSubmit={submit} className="space-y-5">
          <Field
            id="admin-username"
            label="Email or username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            value={emailOrUsername}
            onChange={setEmailOrUsername}
          />
          <Field
            id="admin-password"
            label="Password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={setPassword}
          />
          <SubmitButton loading={busy} loadingLabel="Logging in...">
            Log in
          </SubmitButton>
        </form>
      </div>
    </main>
  );
}
