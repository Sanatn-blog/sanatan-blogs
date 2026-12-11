"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Field from "@/components/auth/Field";
import { useAuth } from "@/hooks/useAuth";
import { payDonation, UnconfirmedPayment } from "@/lib/razorpayCheckout";

const AMOUNTS = [100, 250, 500, 1000, 2500, 5000];
/** Same as /api/payment/create-order. */
const MAX = 1000000;

const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

export default function DonateForm() {
  const { user } = useAuth();
  const router = useRouter();
  const [amount, setAmount] = useState("500");
  // Until the donor types something, a member's own details are filled in.
  const [typed, setTyped] = useState<{ name?: string; email?: string }>({});
  const [errors, setErrors] = useState<{
    amount?: string;
    email?: string;
    form?: string;
  }>({});
  const [unconfirmed, setUnconfirmed] = useState("");
  const [paying, setPaying] = useState(false);

  const name = typed.name ?? user?.name ?? "";
  const email = typed.email ?? user?.email ?? "";
  const value = /^\d+$/.test(amount) ? Number(amount) : 0;
  const valid = value >= 1 && value <= MAX;

  const changeAmount = (amount: string) => {
    setAmount(amount);
    setErrors((errors) => ({ ...errors, amount: undefined }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found = {
      ...(!valid && {
        amount: `Enter a whole amount from ₹1 to ${rupees(MAX)}.`,
      }),
      ...(email.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && {
          email: "Enter a valid email, or leave it empty.",
        }),
    };
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setPaying(true);
    try {
      const paymentId = await payDonation({
        amount: value,
        name: name.trim(),
        email: email.trim(),
      });
      if (paymentId) {
        router.push(`/donate/success?payment=${paymentId}`);
        return;
      }
    } catch (error) {
      if (error instanceof UnconfirmedPayment) setUnconfirmed(error.paymentId);
      else setErrors({ form: (error as Error).message });
    }
    setPaying(false);
  };

  if (unconfirmed) {
    return (
      <div role="alert" className="rounded-xl border border-gray-300 p-6">
        <h2 className="font-display text-2xl text-gray-900">
          We could not confirm your payment
        </h2>
        <p className="mt-3 leading-relaxed text-gray-700">
          Your money may already have been sent, so please do not pay again.{" "}
          <Link
            href="/contact"
            className="font-semibold text-orange-700 underline-offset-4 hover:underline"
          >
            Write to us
          </Link>{" "}
          with this payment ID and we will check it:
        </p>
        <p className="mt-3 break-all font-mono text-gray-900">{unconfirmed}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div role="group" aria-label="Choose an amount">
        <div className="grid grid-cols-3 gap-3">
          {AMOUNTS.map((option) => {
            const active = amount === String(option);
            return (
              <button
                key={option}
                type="button"
                aria-pressed={active}
                onClick={() => changeAmount(String(option))}
                className={`min-h-14 rounded-lg border text-lg font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 ${
                  active
                    ? "border-[#4a1206] bg-[#4a1206] text-white"
                    : "border-gray-300 text-gray-900 hover:border-orange-600 hover:text-orange-700"
                }`}
              >
                {rupees(option)}
              </button>
            );
          })}
        </div>
      </div>
      <Field
        id="amount"
        label="Amount in rupees"
        inputMode="numeric"
        autoComplete="off"
        maxLength={7}
        value={amount}
        onChange={changeAmount}
        error={errors.amount}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id="name"
          label="Name (optional)"
          autoComplete="name"
          maxLength={100}
          value={name}
          onChange={(name) => setTyped({ ...typed, name })}
        />
        <Field
          id="email"
          label="Email (optional)"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(email) => {
            setTyped({ ...typed, email });
            setErrors((errors) => ({ ...errors, email: undefined }));
          }}
          error={errors.email}
        />
      </div>
      <div>
        <button
          type="submit"
          disabled={paying}
          className="min-h-12 w-full rounded-lg bg-orange-700 px-6 font-semibold text-white transition-colors hover:bg-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 disabled:opacity-60"
        >
          {paying
            ? "Opening payment..."
            : valid
              ? `Donate ${rupees(value)}`
              : "Donate"}
        </button>
        {errors.form && (
          <p role="alert" className="mt-3 text-sm font-medium text-red-700">
            {errors.form}
          </p>
        )}
        <p className="mt-3 text-sm text-gray-600">
          You pay by UPI, card or net banking in Razorpay&apos;s secure window.
          We never see your card details.
        </p>
      </div>
    </form>
  );
}
