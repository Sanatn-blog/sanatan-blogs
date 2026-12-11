import { BookOpen } from "lucide-react";

/**
 * Fills the screen while a whole page waits. It fades in after a moment, so
 * quick loads do not flash it.
 */
export default function PageLoader() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex min-h-dvh items-center justify-center bg-white"
    >
      <div className="page-loader flex flex-col items-center" aria-hidden>
        <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-orange-600">
          <BookOpen className="h-7 w-7 text-white" />
        </span>
        <span className="mt-4 text-xl font-bold text-gray-900">
          सनातन Blogs
        </span>
        <span className="mt-5 block h-1 w-32 overflow-hidden rounded-full bg-orange-100">
          <span className="page-loader-bar block h-full w-2/5 rounded-full bg-orange-600" />
        </span>
      </div>
    </div>
  );
}
