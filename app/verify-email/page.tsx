"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth";
import AuthShell, {
  FormError,
  SubmitButton,
  authLinkClass,
} from "@/components/auth/AuthShell";
import { CodeField, ResendCode, isCode } from "@/components/auth/CodeField";
import Field from "@/components/auth/Field";

const NETWORK_ERROR = "Something went wrong. Check your connection and try again.";

export default function VerifyEmailPage() {
  const emailFromLink = useSearchParams().get("email") || "";
  const [email, setEmail] = useState(emailFromLink);
  const [otp, setOtp] = useState("");
  const [codeError, setCodeError] = useState("");
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { updateUser } = useAuth();

  const showCodeError = (message: string) => {
    setCodeError(message);
    document.getElementById("otp")?.focus();
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!isCode(otp)) {
      showCodeError("Enter all 6 digits from the email.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/verify-email-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), otp }),
      });
      const data = await response.json();

      if (response.ok) {
        if (data.accessToken) {
          localStorage.setItem("accessToken", data.accessToken);
        }
        if (data.user) {
          updateUser(data.user);
        }
        router.push("/email-verified");
        return;
      }

      const message: string = data.message || "Could not verify your email.";
      if (data.field === "otp") {
        showCodeError(message);
      } else {
        setFormError(message);
      }
    } catch (error) {
      console.error("Verification error:", error);
      setFormError(NETWORK_ERROR);
    } finally {
      setLoading(false);
    }
  };

  const resendCode = async (): Promise<boolean> => {
    setFormError("");
    setCodeError("");

    if (!email.trim()) {
      setFormError("Enter your email first.");
      return false;
    }

    try {
      const response = await fetch("/api/auth/resend-email-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (response.ok) {
        toast.success("New code sent. Check your inbox.");
        return true;
      }
      const data = await response.json();
      setFormError(data.message || "Could not send the code.");
    } catch (error) {
      console.error("Resend code error:", error);
      setFormError(NETWORK_ERROR);
    }
    return false;
  };

  return (
    <AuthShell
      title="Verify your email"
      subtitle="Enter the 6-digit code we emailed you. If you cannot find it, check your spam folder."
      verse={{
        text: "उत्तिष्ठत जाग्रत प्राप्य वरान्निबोधत",
        meaning: "Arise, awake, and learn from the best.",
        source: "Katha Upanishad 1.3.14",
      }}
    >
      {formError && <FormError>{formError}</FormError>}
      <form onSubmit={handleVerify} className="space-y-5">
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={setEmail}
        />
        <div>
          <CodeField
            autoFocus={!!emailFromLink}
            value={otp}
            onChange={(value) => {
              setOtp(value);
              setCodeError("");
            }}
            error={codeError}
          />
          <div className="mt-1 text-sm">
            <ResendCode onResend={resendCode} />
          </div>
        </div>
        <SubmitButton loading={loading} loadingLabel="Verifying...">
          Verify email
        </SubmitButton>
      </form>
      <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <Link href="/login" className={authLinkClass}>
          Back to log in
        </Link>
        <Link href="/contact" className={authLinkClass}>
          Contact support
        </Link>
      </p>
    </AuthShell>
  );
}
