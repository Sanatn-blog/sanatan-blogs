import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { tiro } from "@/lib/fonts";
import DonateForm from "./DonateForm";

export const metadata: Metadata = {
  title: "Donate",
  description:
    "Help keep Sanatan Blogs running and free to read. Donate by UPI, card or net banking.",
  alternates: { canonical: "/donate" },
};

const textLink =
  "font-semibold text-orange-700 underline-offset-4 hover:underline";

export default function DonatePage() {
  return (
    <div className={`${tiro.variable} min-h-screen bg-white`}>
      <div className="mx-auto grid max-w-7xl gap-x-16 gap-y-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-2 lg:px-8 lg:py-20">
        <div className="max-w-xl">
          <h1 className="text-balance font-display text-4xl leading-[1.15] text-gray-900 sm:text-5xl sm:leading-[1.15]">
            Help keep Sanatan Blogs free to read
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-gray-700">
            Every article here is free, and you do not need an account to read.
            Your donation goes towards hosting the site and making it better for
            readers and writers.
          </p>
          <p className="mt-4 leading-relaxed text-gray-600">
            This is a one-time donation. If something goes wrong with a payment,{" "}
            <Link href="/contact" className={textLink}>
              write to us
            </Link>
            .
          </p>
        </div>

        <div className="max-w-xl lg:row-span-2">
          <DonateForm />
        </div>

        <section
          aria-labelledby="qr"
          className="flex max-w-xl flex-wrap items-center gap-x-8 gap-y-5 border-t border-gray-200 pt-8 lg:self-start"
        >
          <Image
            src="/donate-qr.png"
            alt="QR code for paying by UPI"
            width={176}
            height={176}
            className="rounded-lg border border-gray-200"
          />
          <div className="min-w-52 flex-1">
            <h2 id="qr" className="font-display text-2xl text-gray-900">
              Or scan to pay by UPI
            </h2>
            <p className="mt-2 leading-relaxed text-gray-600">
              Use any UPI app and enter the amount there. You can also pay on{" "}
              <a
                href="https://razorpay.me/@vedicsanatanblogsuse"
                target="_blank"
                rel="noopener noreferrer"
                className={textLink}
              >
                our Razorpay page
              </a>
              .
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
