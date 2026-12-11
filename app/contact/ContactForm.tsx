"use client";

import { useEffect, useRef, useState } from "react";
import { FormError, SubmitButton } from "@/components/auth/AuthShell";
import Field, { controlClass } from "@/components/auth/Field";

const emptyForm = { name: "", email: "", subject: "", message: "" };

const subjects = [
  ["general", "General question"],
  ["technical", "Technical problem"],
  ["content", "An article or comment"],
  ["partnership", "Partnership"],
  ["feedback", "Feedback"],
  ["other", "Something else"],
];

const MAX_MESSAGE = 2000;

export default function ContactForm() {
  const [form, setForm] = useState(emptyForm);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const thanksRef = useRef<HTMLHeadingElement>(null);

  // The form is replaced by the thank-you note, so move focus along with it.
  useEffect(() => {
    if (sent) thanksRef.current?.focus();
  }, [sent]);

  const set = (field: keyof typeof emptyForm) => (value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (response.ok) {
        setSent(true);
        setForm(emptyForm);
      } else {
        const data = await response.json();
        setError(data.error || "Your message was not sent. Please try again.");
      }
    } catch (error) {
      console.error("Contact form error:", error);
      setError(
        "Your message was not sent. Check your connection and try again.",
      );
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="self-start rounded-lg border border-green-700/30 bg-green-50 p-6 sm:p-8">
        <h2
          ref={thanksRef}
          tabIndex={-1}
          className="font-display text-3xl text-gray-900 focus:outline-none"
        >
          Message sent
        </h2>
        <p className="mt-2 text-gray-700">
          Thank you for writing. We will reply to your email address.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-5 font-semibold text-orange-700 underline-offset-4 hover:underline"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <div>
      {error && <FormError>{error}</FormError>}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 items-start gap-5 sm:grid-cols-2">
          <Field
            id="name"
            label="Name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={100}
            value={form.name}
            onChange={set("name")}
          />
          <Field
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={set("email")}
          />
        </div>

        <div>
          <label
            htmlFor="subject"
            className="mb-1.5 block text-sm font-medium text-gray-900"
          >
            What is it about?
          </label>
          <select
            id="subject"
            name="subject"
            required
            value={form.subject}
            onChange={(e) => set("subject")(e.target.value)}
            className={`${controlClass(false)} text-base`}
          >
            <option value="">Choose one</option>
            {subjects.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <div className="mb-1.5 flex items-baseline justify-between gap-4 text-sm">
            <label htmlFor="message" className="font-medium text-gray-900">
              Message
            </label>
            <span className="tabular-nums text-gray-600">
              {form.message.length} / {MAX_MESSAGE}
            </span>
          </div>
          <textarea
            id="message"
            name="message"
            required
            minLength={10}
            maxLength={MAX_MESSAGE}
            rows={7}
            value={form.message}
            onChange={(e) => set("message")(e.target.value)}
            className={`${controlClass(false)} block resize-y py-3 text-base`}
          />
        </div>

        <SubmitButton loading={sending} loadingLabel="Sending...">
          Send message
        </SubmitButton>
      </form>
    </div>
  );
}
