import { secondaryButton } from "./ui";

interface PagerProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

export default function Pager({ page, totalPages, onChange }: PagerProps) {
  if (totalPages <= 1) return null;

  const go = (next: number) => {
    onChange(next);
    window.scrollTo({ top: 0 });
  };

  return (
    <nav
      aria-label="Pages"
      className="mt-10 flex items-center justify-center gap-5"
    >
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => go(page - 1)}
        className={secondaryButton}
      >
        Previous
      </button>
      <span className="text-sm tabular-nums text-gray-700">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => go(page + 1)}
        className={secondaryButton}
      >
        Next
      </button>
    </nav>
  );
}
