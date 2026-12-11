"use client";

import { useState } from "react";
import Link from "next/link";
import Field from "@/components/auth/Field";
import PasswordRules, {
  isStrongPassword,
} from "@/components/auth/PasswordRules";
import { callApi } from "@/lib/callApi";
import { primaryButton, textLink } from "../ui";
import { Section, StatusText, type Status } from "./Section";

const empty = { current: "", next: "", confirm: "" };
type Values = typeof empty;

export default function PasswordForm() {
  return (
    <Section id="password-title" title="Password">
      <PasswordFields />
    </Section>
  );
}

/** The form alone. `admin` changes the password from the admin session. */
export function PasswordFields({ admin = false }) {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Partial<Values>>({});
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<Status>();

  const change = (name: keyof Values) => (value: string) => {
    setValues((values) => ({ ...values, [name]: value }));
    setErrors((errors) => ({ ...errors, [name]: undefined }));
    setStatus(undefined);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found: Partial<Values> = {
      ...(!values.current && { current: "Enter your current password." }),
      ...(!isStrongPassword(values.next) && {
        next: "The new password does not meet the rules below.",
      }),
      ...(values.confirm !== values.next && {
        confirm: "The two passwords are not the same.",
      }),
    };
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    try {
      await callApi(`/api/${admin ? "admin" : "profile"}/change-password`, "POST", {
        currentPassword: values.current,
        newPassword: values.next,
      });
      setValues(empty);
      setStatus({ ok: true, text: "Password changed." });
    } catch (error) {
      setStatus({ ok: false, text: (error as Error).message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <Field
        id="current-password"
        label="Current password"
        labelAside={
          !admin && (
            <Link href="/forgot-password" className={textLink}>
              Forgot password?
            </Link>
          )
        }
        type="password"
        autoComplete="current-password"
        value={values.current}
        onChange={change("current")}
        error={errors.current}
      />
      <Field
        id="new-password"
        label="New password"
        type="password"
        autoComplete="new-password"
        value={values.next}
        onChange={change("next")}
        error={errors.next}
      />
      <PasswordRules password={values.next} />
      <Field
        id="confirm-password"
        label="Confirm new password"
        type="password"
        autoComplete="new-password"
        value={values.confirm}
        onChange={change("confirm")}
        error={errors.confirm}
      />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button type="submit" disabled={saving} className={primaryButton}>
          {saving ? "Saving..." : "Change password"}
        </button>
        <StatusText status={status} />
      </div>
    </form>
  );
}
