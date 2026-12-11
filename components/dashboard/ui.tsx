/** Small pieces every dashboard page uses. */

export const textLink =
  "font-semibold text-orange-700 underline-offset-4 hover:underline";

export const primaryButton =
  "inline-flex min-h-12 items-center justify-center rounded-lg bg-orange-700 px-6 font-semibold text-white transition-colors hover:bg-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 disabled:opacity-60";

export const secondaryButton =
  "inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg border border-gray-300 px-4 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 disabled:opacity-60";

export const quietButton =
  "min-h-11 text-sm font-medium text-gray-600 underline-offset-4 hover:text-gray-900 hover:underline disabled:opacity-60";

export function PageTitle({
  title,
  children,
}: {
  title: string;
  /** Shown at the end of the row. */
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
      <h1 className="font-display text-3xl text-gray-900 sm:text-4xl">
        {title}
      </h1>
      {children}
    </div>
  );
}

/** Buttons that choose what a list shows. */
export function Filters<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly (readonly [value: T, name: string])[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(([option, name]) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className={`min-h-10 rounded-full border px-4 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 ${
            option === value
              ? "border-[#4a1206] bg-[#4a1206] font-medium text-white"
              : "border-gray-300 text-gray-700 hover:border-orange-600 hover:text-orange-700"
          }`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

export function LoadFailed({
  message,
  retry,
}: {
  message: string;
  retry: () => void;
}) {
  return (
    <p role="alert" className="mt-6 text-gray-700">
      {message}{" "}
      <button type="button" onClick={retry} className={textLink}>
        Try again
      </button>
    </p>
  );
}

export function Skeleton({ rows }: { rows: number }) {
  return (
    <div role="status" aria-label="Loading" className="mt-6 space-y-4">
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          className="h-14 rounded-lg bg-gray-100 motion-safe:animate-pulse"
        />
      ))}
    </div>
  );
}
