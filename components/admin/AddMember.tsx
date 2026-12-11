"use client";

import { useState } from "react";
import Field from "@/components/auth/Field";
import { primaryButton, secondaryButton } from "@/components/dashboard/ui";
import { useAction } from "@/hooks/useAction";
import { callApi } from "@/lib/callApi";
import { Dialog, ErrorText, SelectField, roleNames } from "./ui";

const empty = { name: "", email: "", phoneNumber: "", role: "user" };

export default function AddMember({
  canAddAdmins,
  onClose,
  onAdded,
}: {
  canAddAdmins: boolean;
  onClose: () => void;
  onAdded: () => void;
}) {
  const [values, setValues] = useState(empty);
  const [checked, setChecked] = useState(false);
  const { run, busy, error } = useAction();

  const set = (name: keyof typeof empty) => (value: string) =>
    setValues((values) => ({ ...values, [name]: value }));

  const problems = {
    name: values.name.trim().length < 2 ? "Enter their name." : undefined,
    email: /^\S+@\S+\.\S+$/.test(values.email.trim())
      ? undefined
      : "Enter their email.",
    phoneNumber: values.phoneNumber.trim()
      ? undefined
      : "Enter their phone number.",
  };
  const errors: Partial<typeof problems> = checked ? problems : {};

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setChecked(true);
    if (Object.values(problems).some(Boolean)) return;
    const ok = await run(
      () => callApi("/api/admin/users", "POST", values),
      `${values.name.trim()} added`,
    );
    if (ok) onAdded();
  };

  return (
    <Dialog title="Add a member" onClose={onClose}>
      <form onSubmit={submit} noValidate className="space-y-5">
        <Field
          id="name"
          label="Name"
          autoComplete="off"
          maxLength={50}
          value={values.name}
          onChange={set("name")}
          error={errors.name}
        />
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="off"
          value={values.email}
          onChange={set("email")}
          error={errors.email}
        />
        <Field
          id="phoneNumber"
          label="Phone number"
          type="tel"
          autoComplete="off"
          value={values.phoneNumber}
          onChange={set("phoneNumber")}
          error={errors.phoneNumber}
        />
        {canAddAdmins && (
          <SelectField
            id="role"
            label="Role"
            value={values.role}
            options={Object.entries(roleNames)}
            onChange={set("role")}
          />
        )}
        <p className="text-sm text-gray-600">
          The account is active at once. To set a password, they choose “Forgot
          password?” on the login page. No email is sent, so tell them yourself.
        </p>
        <ErrorText>{error}</ErrorText>
        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className={`min-h-12 ${secondaryButton}`}
          >
            Cancel
          </button>
          <button type="submit" disabled={busy} className={primaryButton}>
            {busy ? "Adding..." : "Add member"}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
