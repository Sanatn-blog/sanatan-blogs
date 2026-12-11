"use client";

import { useState } from "react";

/** For dark backgrounds. */
export default function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string }>();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSending(true);
    setStatus(undefined);
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source: "footer" }),
      });
      const data = await response.json();
      setStatus({ ok: response.ok, text: data.message || data.error });
      if (response.ok) setEmail("");
    } catch (error) {
      console.error("Subscribe error:", error);
      setStatus({
        ok: false,
        text: "Could not subscribe you. Please try again.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <label
        htmlFor="footer-email"
        className="block text-sm font-medium text-white"
      >
        Email
      </label>
      <div className="mt-1.5 flex flex-col gap-3 sm:flex-row">
        <input
          id="footer-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setStatus(undefined);
          }}
          className="min-h-12 min-w-0 rounded-lg border border-orange-200/50 bg-white/5 px-4 text-base text-white focus:border-amber-300 focus:outline-none focus:ring-3 focus:ring-amber-300/30 sm:flex-1"
        />
        <button
          type="submit"
          disabled={sending}
          className="min-h-12 rounded-lg bg-white px-6 font-semibold text-[#4a1206] transition-colors hover:bg-orange-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-60"
        >
          {sending ? "Subscribing..." : "Subscribe"}
        </button>
      </div>
      <p
        role={status && !status.ok ? "alert" : "status"}
        className={`mt-2 text-sm ${status?.ok ? "text-green-300" : "text-red-300"}`}
      >
        {status?.text}
      </p>
    </form>
  );
}
