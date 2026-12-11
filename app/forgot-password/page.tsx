"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import AuthShell, {
  FormError,
  SubmitButton,
  authLinkClass,
} from "@/components/auth/AuthShell";
import { CodeField, ResendCode, isCode } from "@/components/auth/CodeField";
import Field from "@/components/auth/Field";
import PasswordRules, {
  isStrongPassword,
} from "@/components/auth/PasswordRules";

type Errors = Partial<
  Record<"form" | "otp" | "newPassword" | "confirmPassword", string>
>;

const verse = {
  text: "असतो मा सद्गमय",
  meaning: "Lead me from untruth to truth.",
  source: "Brihadaranyaka Upanishad 1.3.28",
};

const NETWORK_ERROR = "Something went wrong. Check your connection and try again.";

export default function ForgotPasswordPage() {
  const [codeSent, setCodeSent] = useState(false);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const clearError = (field: keyof Errors) =>
    setErrors((current) => ({ ...current, [field]: undefined }));

  const showErrors = (found: Errors) => {
    setErrors(found);
    document.getElementById(Object.keys(found)[0])?.focus();
  };

  const sendCode = async (): Promise<boolean> => {
    setErrors({});
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (response.ok) return true;
      const data = await response.json();
      setErrors({ form: data.message || "Could not send the code." });
    } catch {
      setErrors({ form: NETWORK_ERROR });
    }
    return false;
  };

  const handleEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (await sendCode()) setCodeSent(true);
    setLoading(false);
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();

    const found: Errors = {};
    if (!isCode(otp)) found.otp = "Enter all 6 digits from the email.";
    if (!isStrongPassword(newPassword))
      found.newPassword = "Choose a password that meets every rule below.";
    if (newPassword !== confirmPassword)
      found.confirmPassword = "Passwords do not match.";
    if (Object.keys(found).length > 0) {
      showErrors(found);
      return;
    }

    setErrors({});
    setLoading(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), otp, newPassword }),
      });

      if (response.ok) {
        toast.success("Password changed. Log in with your new password.");
        router.push("/login");
        return;
      }

      const data = await response.json();
      const message: string = data.message || "Could not change the password.";
      if (data.field === "otp") {
        showErrors({ otp: message });
      } else if (/password/i.test(message)) {
        showErrors({ newPassword: message });
      } else {
        setErrors({ form: message });
      }
    } catch {
      setErrors({ form: NETWORK_ERROR });
    } finally {
      setLoading(false);
    }
  };

  const changeEmail = () => {
    setCodeSent(false);
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setErrors({});
  };

  if (!codeSent) {
    return (
      <AuthShell
        title="Reset your password"
        subtitle="Enter the email you signed up with and we will send you a 6-digit code."
        verse={verse}
      >
        {errors.form && <FormError>{errors.form}</FormError>}
        <form onSubmit={handleEmail} className="space-y-5">
          <Field
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={setEmail}
          />
          <SubmitButton loading={loading} loadingLabel="Sending code...">
            Send code
          </SubmitButton>
        </form>
        <p className="mt-6 text-sm">
          <Link href="/login" className={authLinkClass}>
            Back to log in
          </Link>
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Choose a new password"
      subtitle={
        <>
          If <strong className="break-words text-gray-900">{email}</strong> has
          an account, a 6-digit code is on its way. Check spam too.{" "}
          <button type="button" onClick={changeEmail} className={authLinkClass}>
            Change email
          </button>
        </>
      }
      verse={verse}
    >
      {errors.form && <FormError>{errors.form}</FormError>}
      <form onSubmit={handleReset} noValidate className="space-y-5">
        <div>
          <CodeField
            autoFocus
            value={otp}
            onChange={(value) => {
              setOtp(value);
              clearError("otp");
            }}
            error={errors.otp}
          />
          <div className="mt-1 text-sm">
            <ResendCode justSent onResend={sendCode} />
          </div>
        </div>
        <Field
          id="newPassword"
          label="New password"
          type="password"
          autoComplete="new-password"
          required
          value={newPassword}
          onChange={(value) => {
            setNewPassword(value);
            clearError("newPassword");
          }}
          error={errors.newPassword}
        />
        <Field
          id="confirmPassword"
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={(value) => {
            setConfirmPassword(value);
            clearError("confirmPassword");
          }}
          error={errors.confirmPassword}
        />
        <PasswordRules password={newPassword} />
        <SubmitButton loading={loading} loadingLabel="Changing password...">
          Change password
        </SubmitButton>
      </form>
    </AuthShell>
  );
}
