import type { Metadata } from "next";
import Link from "next/link";
import { tiro } from "@/lib/fonts";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Send Sanatan Blogs a question, report a problem or share feedback by form, email or phone.",
  alternates: { canonical: "/contact" },
};

const textLink =
  "font-semibold text-orange-700 underline-offset-4 hover:underline";

const questions = [
  {
    question: "How can I publish an article?",
    answer: (
      <>
        <Link href="/register" className={textLink}>
          Create an account
        </Link>{" "}
        and verify your email. After that you can write and publish.
      </>
    ),
  },
  {
    question: "Is it free?",
    answer:
      "Yes. Reading and writing are both free. We believe spiritual wisdom should be open to everyone.",
  },
  {
    question: "How do I report an article or comment?",
    answer:
      "Send us its link with the form above and choose “An article or comment”.",
  },
  {
    question: "Can I reuse content from this site?",
    answer: (
      <>
        Please ask us first, and credit the writer. The details are in our{" "}
        <Link href="/terms" className={textLink}>
          Terms of Service
        </Link>
        .
      </>
    ),
  },
];

export default function ContactPage() {
  return (
    <div className={`${tiro.variable} min-h-screen bg-white`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 py-10 sm:py-14 lg:grid-cols-[2fr_3fr] lg:gap-20 lg:py-20">
          <div>
            <h1 className="font-display text-4xl text-gray-900 sm:text-5xl">
              Contact us
            </h1>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-gray-600">
              Ask a question, report a problem or tell us what to improve. We
              usually reply within 24 hours.
            </p>
            <dl className="mt-8 max-w-md divide-y divide-gray-200 border-y border-gray-200">
              <div className="py-4">
                <dt className="text-sm text-gray-600">Email</dt>
                <dd className="mt-1 break-words text-lg">
                  <a href="mailto:info@sanatanblogs.com" className={textLink}>
                    info@sanatanblogs.com
                  </a>
                </dd>
              </div>
              <div className="py-4">
                <dt className="text-sm text-gray-600">Phone</dt>
                <dd className="mt-1 text-lg">
                  <a href="tel:+919251233948" className={textLink}>
                    +91 92512 33948
                  </a>
                  <span className="mt-0.5 block text-sm text-gray-600">
                    Monday to Friday, 9 AM to 6 PM
                  </span>
                </dd>
              </div>
            </dl>
          </div>

          <ContactForm />
        </div>

        <section
          aria-labelledby="questions"
          className="border-t border-gray-200 py-14 lg:py-20"
        >
          <h2
            id="questions"
            className="font-display text-3xl text-gray-900 sm:text-4xl"
          >
            Common questions
          </h2>
          <dl className="mt-8 grid grid-cols-1 gap-x-16 gap-y-8 md:grid-cols-2">
            {questions.map(({ question, answer }) => (
              <div key={question}>
                <dt className="text-lg font-semibold text-gray-900">
                  {question}
                </dt>
                <dd className="mt-2 max-w-lg text-gray-700">{answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
