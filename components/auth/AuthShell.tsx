import Link from "next/link";
import { BookOpen } from "lucide-react";
import { tiro } from "@/lib/fonts";

interface AuthShellProps {
  title: string;
  subtitle: React.ReactNode;
  verse: { text: string; meaning: string; source: string };
  /** Widens the form column for forms that pair fields side by side. */
  wide?: boolean;
  children: React.ReactNode;
}

function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-3 text-xl font-bold ${className}`}
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-600">
        <BookOpen className="h-5 w-5 text-white" aria-hidden />
      </span>
      सनातन Blogs
    </Link>
  );
}

/** Login and signup pages have no navbar, so the logo is the way home. */
export default function AuthShell({
  title,
  subtitle,
  verse,
  wide,
  children,
}: AuthShellProps) {
  return (
    <div
      className={`${tiro.variable} grid min-h-screen grid-cols-1 bg-white lg:grid-cols-[2fr_3fr]`}
    >
      <aside className="hidden bg-[#4a1206] lg:block">
        <div className="sticky top-0 flex h-screen flex-col justify-between p-10 xl:p-14">
          <Logo className="self-start text-white" />
          <figure>
            <blockquote
              lang="sa"
              className="text-balance font-display text-4xl leading-normal text-amber-300 xl:text-5xl xl:leading-normal"
            >
              {verse.text}
            </blockquote>
            <figcaption className="mt-4 text-lg text-orange-100">
              {verse.meaning}
              <span className="mt-1 block text-base text-orange-200">
                {verse.source}
              </span>
            </figcaption>
          </figure>
        </div>
      </aside>

      <div className="flex flex-col px-4 py-6 sm:px-8 lg:justify-center lg:py-12">
        <div className={`mx-auto w-full ${wide ? "max-w-xl" : "max-w-md"}`}>
          <Logo className="text-gray-900 lg:hidden" />
          <h1 className="mt-10 font-display text-4xl text-gray-900 lg:mt-0">
            {title}
          </h1>
          <p className="mt-2 text-gray-600">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}

export const authLinkClass =
  "font-semibold text-orange-700 underline-offset-4 hover:underline";

export function AuthLoading() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex min-h-screen items-center justify-center bg-white"
    >
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-gray-200 border-t-orange-600" />
    </div>
  );
}

export function FormError({ children }: { children: React.ReactNode }) {
  return (
    <p
      role="alert"
      className="mb-5 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
    >
      {children}
    </p>
  );
}

export function SubmitButton({
  loading,
  loadingLabel,
  children,
}: {
  loading: boolean;
  loadingLabel: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="min-h-12 w-full rounded-lg bg-orange-700 px-6 font-semibold text-white transition-colors hover:bg-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? loadingLabel : children}
    </button>
  );
}
