import type { Metadata } from "next";
import Link from "next/link";
import { tiro } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "Thank you",
  robots: { index: false },
};

export default async function DonateSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ payment?: string | string[] }>;
}) {
  const { payment } = await searchParams;
  // Anyone can write anything in the address, so only show a real-looking id.
  const paymentId =
    typeof payment === "string" && /^pay_\w{1,40}$/.test(payment) && payment;

  return (
    <div className={`${tiro.variable} min-h-screen bg-white`}>
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="max-w-xl">
          <h1 className="font-display text-4xl text-gray-900 sm:text-5xl">
            Thank you for your support
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-gray-700">
            Your donation helps keep every article on Sanatan Blogs free to
            read.
          </p>
          {paymentId && (
            <p className="mt-5 leading-relaxed text-gray-700">
              Your payment ID is{" "}
              <span className="break-all font-mono text-gray-900">
                {paymentId}
              </span>
              . Keep it in case you need to{" "}
              <Link
                href="/contact"
                className="font-semibold text-orange-700 underline-offset-4 hover:underline"
              >
                ask us about this payment
              </Link>
              .
            </p>
          )}
          <Link
            href="/blogs"
            className="mt-8 inline-flex min-h-12 items-center rounded-lg bg-orange-700 px-6 font-semibold text-white transition-colors hover:bg-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
          >
            Read articles
          </Link>
        </div>
      </div>
    </div>
  );
}
