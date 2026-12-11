import Link from "next/link";
import AuthShell from "@/components/auth/AuthShell";

const button =
  "inline-flex min-h-12 items-center justify-center rounded-lg px-6 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700";

export default function EmailVerifiedPage() {
  return (
    <AuthShell
      title="Your email is verified"
      subtitle="Your account is active. You can now write, like, comment on and bookmark articles."
      verse={{
        text: "सत्यं वद धर्मं चर",
        meaning: "Speak the truth. Walk in dharma.",
        source: "Taittiriya Upanishad 1.11.1",
      }}
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href="/write-blog"
          className={`${button} bg-orange-700 text-white hover:bg-orange-800`}
        >
          Write an article
        </Link>
        <Link
          href="/"
          className={`${button} border border-gray-400 text-gray-900 hover:border-orange-600 hover:text-orange-700`}
        >
          Go to home page
        </Link>
      </div>
    </AuthShell>
  );
}
