import Form from "next/form";
import { Search } from "lucide-react";

interface SearchFormProps {
  defaultValue?: string;
  /** Keeps the current filters when a new search is submitted. */
  hidden?: Record<string, string>;
  className?: string;
}

export default function SearchForm({
  defaultValue,
  hidden = {},
  className = "",
}: SearchFormProps) {
  return (
    <Form
      action="/blogs"
      role="search"
      className={`flex max-w-lg rounded-lg border border-gray-400 bg-white p-1 focus-within:border-orange-600 focus-within:ring-2 focus-within:ring-orange-600/25 ${className}`}
    >
      {Object.entries(hidden).map(
        ([name, value]) =>
          value && <input key={name} type="hidden" name={name} value={value} />,
      )}
      <label htmlFor="article-search" className="sr-only">
        Search articles
      </label>
      <input
        key={defaultValue}
        id="article-search"
        name="search"
        type="search"
        defaultValue={defaultValue}
        placeholder="Search articles"
        className="min-w-0 flex-1 bg-transparent px-3 text-base text-gray-900 placeholder:text-gray-500 focus:outline-none"
      />
      <button
        type="submit"
        className="inline-flex min-h-11 items-center gap-2 rounded-md bg-orange-700 px-4 font-semibold text-white transition-colors hover:bg-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700 sm:px-5"
      >
        <Search className="h-4 w-4" aria-hidden />
        Search
      </button>
    </Form>
  );
}
