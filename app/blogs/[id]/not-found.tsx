import Link from "next/link";
import { tiro } from "@/lib/fonts";

export default function ArticleNotFound() {
  return (
    <div className={`${tiro.variable} min-h-screen bg-white`}>
      <div className="mx-auto max-w-[43rem] px-4 py-20 sm:px-6 sm:py-28">
        <h1 className="font-display text-4xl text-gray-900">
          This article is not available
        </h1>
        <p className="mt-4 text-lg text-gray-600">
          It may have been removed or unpublished, or the link may be wrong.
        </p>
        <Link
          href="/blogs"
          className="mt-8 inline-flex min-h-12 items-center rounded-lg bg-orange-700 px-6 font-semibold text-white transition-colors hover:bg-orange-800"
        >
          See all articles
        </Link>
      </div>
    </div>
  );
}
