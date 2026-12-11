"use client";

import { useEffect, useState } from "react";
import Field from "./Field";

interface CodeFieldProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  autoFocus?: boolean;
}

export const isCode = (value: string) => /^\d{6}$/.test(value);

/** The 6-digit code from an email. Pasting "123 456" works. */
export function CodeField({ onChange, ...props }: CodeFieldProps) {
  return (
    <Field
      {...props}
      id="otp"
      label="6-digit code"
      inputMode="numeric"
      autoComplete="one-time-code"
      hint="The code expires 10 minutes after we send it"
      required
      onChange={(value) => onChange(value.replace(/\D/g, "").slice(0, 6))}
      inputClassName="text-2xl font-semibold tabular-nums tracking-[0.35em]"
    />
  );
}

interface ResendCodeProps {
  /** Resolves to true when a code went out, which starts the cooldown. */
  onResend: () => Promise<boolean>;
  /** Start in cooldown because a code was sent just before this appeared. */
  justSent?: boolean;
}

const COOLDOWN = 60;

export function ResendCode({ onResend, justSent }: ResendCodeProps) {
  const [seconds, setSeconds] = useState(justSent ? COOLDOWN : 0);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (seconds === 0) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const resend = async () => {
    setSending(true);
    if (await onResend()) setSeconds(COOLDOWN);
    setSending(false);
  };

  return (
    <button
      type="button"
      onClick={resend}
      disabled={sending || seconds > 0}
      className="min-h-10 font-semibold tabular-nums text-orange-700 underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-gray-600 disabled:no-underline"
    >
      {sending
        ? "Sending..."
        : seconds > 0
          ? `Send again in ${seconds}s`
          : "Send the code again"}
    </button>
  );
}
