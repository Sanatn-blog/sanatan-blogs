/** What loading skeletons are made of. */

/** One grey bar. A `rounded-*` or `bg-*` class replaces the usual one. */
export function Bone({ className }: { className: string }) {
  return (
    <span
      className={`block shrink-0 motion-safe:animate-pulse ${
        /\brounded/.test(className) ? "" : "rounded"
      } ${/\bbg-/.test(className) ? "" : "bg-gray-200"} ${className}`}
    />
  );
}

/** Goes around a skeleton, to say once that something is loading. */
export function Loading({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" aria-label="Loading">
      <div aria-hidden>{children}</div>
    </div>
  );
}

export const times = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Text of uneven length looks more like text. */
const widths = ["w-3/5", "w-2/5", "w-1/2", "w-2/3", "w-5/12"];
export const width = (i: number) => widths[i % widths.length];
