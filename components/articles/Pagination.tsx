import Link from "next/link";

interface PaginationProps {
  page: number;
  totalPages: number;
  href: (page: number) => string;
}

export default function Pagination({
  page,
  totalPages,
  href,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1,
  );
  const box =
    "inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-3 tabular-nums";
  const step = `${box} border border-gray-300 text-gray-900 hover:border-orange-600 hover:text-orange-700`;

  return (
    <nav
      aria-label="Pages"
      className="mt-14 flex flex-wrap items-center justify-center gap-1.5"
    >
      {page > 1 && (
        <Link href={href(page - 1)} className={step}>
          Previous
        </Link>
      )}
      {pages.map((n, i) => (
        <span key={n} className="contents">
          {i > 0 && n - pages[i - 1] > 1 && (
            <span className="px-1 text-gray-500">…</span>
          )}
          <Link
            href={href(n)}
            aria-label={`Page ${n}`}
            aria-current={n === page ? "page" : undefined}
            className={
              n === page
                ? `${box} bg-[#4a1206] font-semibold text-white`
                : `${box} text-gray-700 hover:bg-orange-50`
            }
          >
            {n}
          </Link>
        </span>
      ))}
      {page < totalPages && (
        <Link href={href(page + 1)} className={step}>
          Next
        </Link>
      )}
    </nav>
  );
}
