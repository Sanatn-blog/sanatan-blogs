import { ADMIN_PATH } from "@/lib/adminSession";

/**
 * Grey outlines of the admin pages, shown while they load. Each follows the
 * layout of its page, so that little moves when the content arrives.
 */

const card = "overflow-hidden rounded-xl border border-gray-200 bg-white";

function Bone({ className }: { className: string }) {
  return (
    <span
      className={`block shrink-0 motion-safe:animate-pulse ${
        /\brounded/.test(className) ? "" : "rounded"
      } ${/\bbg-/.test(className) ? "" : "bg-gray-200"} ${className}`}
    />
  );
}

const times = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Text of uneven length looks more like text. */
const widths = ["w-3/5", "w-2/5", "w-1/2", "w-2/3", "w-5/12"];
const width = (i: number) => widths[i % widths.length];

/** Goes around a skeleton, to say once that something is loading. */
export function Loading({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" aria-label="Loading">
      <div aria-hidden>{children}</div>
    </div>
  );
}

/** The table of members, articles or subscribers. */
export function TableSkeleton({
  lead,
  checkbox,
}: {
  /** The picture at the start of a row. */
  lead?: "avatar" | "cover";
  checkbox?: boolean;
}) {
  return (
    <div className="mt-6">
      <Bone className="mb-3 h-5 w-24" />
      <div className={`divide-y divide-gray-200 ${card}`}>
        <div className="h-11 bg-gray-50" />
        {times(8).map((i) => (
          <div key={i} className="flex min-h-18 items-center gap-4 px-5 py-3.5">
            {checkbox && <Bone className="mr-3 h-5 w-5" />}
            {lead === "avatar" && (
              <Bone className="hidden h-10 w-10 rounded-full sm:block" />
            )}
            {lead === "cover" && (
              <Bone className="hidden h-12 w-18 rounded-md sm:block" />
            )}
            <div className="min-w-0 flex-1 space-y-2">
              <Bone className={`h-4 ${width(i)}`} />
              {lead && <Bone className={`h-3.5 ${width(i + 1)}`} />}
            </div>
            <Bone className="h-6 w-20 rounded-full" />
            <Bone className="hidden h-4 w-24 lg:block" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function MessagesSkeleton() {
  return (
    <div className="mt-6">
      <Bone className="mb-3 h-5 w-24" />
      <div className={`divide-y divide-gray-200 ${card}`}>
        {times(7).map((i) => (
          <div key={i} className="flex gap-4 px-5 py-4">
            <Bone className="h-10 w-10 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex justify-between gap-4">
                <Bone className="h-4 w-28" />
                <Bone className="h-3.5 w-24" />
              </div>
              <Bone className={`h-4 ${width(i)}`} />
              <Bone className="h-3.5 w-4/5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** A titled card with a list in it. */
function ListCard({
  rows,
  avatar,
  className = "",
}: {
  rows: number;
  avatar?: boolean;
  className?: string;
}) {
  return (
    <div className={`${card} ${className}`}>
      <Bone className="mx-5 mb-4 mt-5 h-6 w-36" />
      <div className="divide-y divide-gray-200 border-t border-gray-200">
        {times(rows).map((i) => (
          <div key={i} className="flex min-h-16 items-center gap-4 px-5 py-3">
            {avatar && <Bone className="h-10 w-10 rounded-full" />}
            <div className="min-w-0 flex-1 space-y-2">
              <Bone className={`h-4 ${width(i)}`} />
              <Bone className="h-3.5 w-28" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** A titled card with fields and a button. */
function FormCard({ fields }: { fields: number }) {
  return (
    <div className={`p-5 ${card}`}>
      <Bone className="h-6 w-32" />
      {times(fields).map((i) => (
        <div key={i} className="mt-5">
          <Bone className="mb-2 h-4 w-24" />
          <Bone className="h-12 w-full rounded-lg" />
        </div>
      ))}
      <Bone className="mt-5 h-12 w-36 rounded-lg" />
    </div>
  );
}

export function OverviewSkeleton() {
  return (
    <div className="mt-6 space-y-6">
      <Bone className="h-14 w-full rounded-xl" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
        {times(5).map((i) => (
          <div
            key={i}
            className={`px-5 py-4 last:col-span-2 sm:last:col-span-1 ${card}`}
          >
            <Bone className="h-4 w-20" />
            <Bone className="mt-3 h-8 w-16" />
            <Bone className="mt-3 h-4 w-24" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className={`p-5 ${card}`}>
          <div className="flex flex-wrap justify-between gap-4">
            <Bone className="h-6 w-32" />
            <Bone className="h-10 w-72 max-w-full rounded-full" />
          </div>
          <div className="mt-8 flex h-60 items-end gap-1 border-b border-gray-200">
            {times(30).map((i) => (
              <span
                key={i}
                style={{ height: `${25 + ((i * 37) % 60)}%` }}
                className="flex-1 rounded-t bg-gray-200 motion-safe:animate-pulse"
              />
            ))}
          </div>
        </div>
        <ListCard rows={4} />
        <ListCard rows={6} />
        <ListCard rows={5} />
      </div>
    </div>
  );
}

export function MemberSkeleton() {
  return (
    <>
      <div className="mb-8 mt-4 flex items-center gap-5">
        <Bone className="h-16 w-16 rounded-full" />
        <div className="space-y-3">
          <Bone className="h-9 w-52" />
          <Bone className="h-6 w-28 rounded-full" />
        </div>
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="min-w-0 space-y-6">
          <div className={`p-5 ${card}`}>
            <Bone className="h-6 w-24" />
            <div className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {times(6).map((i) => (
                <div key={i} className="space-y-2">
                  <Bone className="h-3.5 w-20" />
                  <Bone className={`h-4 ${width(i)}`} />
                </div>
              ))}
            </div>
          </div>
          <ListCard rows={3} />
        </div>
        <FormCard fields={2} />
      </div>
    </>
  );
}

export function ArticleSkeleton() {
  return (
    <>
      <div className="mb-8 mt-4 space-y-4">
        <Bone className="h-10 w-4/5 max-w-xl" />
        <Bone className="h-6 w-48 rounded-full" />
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className={`p-5 xl:col-start-2 xl:row-start-1 ${card}`}>
          <Bone className="h-6 w-24" />
          {times(4).map((i) => (
            <Bone key={i} className="mt-3 h-11 w-full rounded-lg" />
          ))}
        </div>
        <div className={`xl:col-start-1 xl:row-start-1 ${card}`}>
          <Bone className="mx-5 mb-4 mt-5 h-6 w-24" />
          <div className="border-t border-gray-200 px-5 py-8 sm:px-8">
            <div className="mx-auto max-w-[43rem] space-y-4">
              <Bone className="mb-8 h-56 w-full rounded-lg sm:h-80" />
              {times(9).map((i) => (
                <Bone
                  key={i}
                  className={`h-5 ${i % 4 === 3 ? "mb-8 w-2/3" : "w-full"}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export function AdminsSkeleton() {
  return (
    <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="min-w-0 space-y-6">
        <ListCard rows={1} avatar />
        <ListCard rows={3} avatar />
      </div>
      <FormCard fields={1} />
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="xl:col-start-2 xl:row-start-1">
        <ListCard rows={1} avatar />
      </div>
      <div className="xl:col-start-1 xl:row-start-1">
        <FormCard fields={3} />
      </div>
    </div>
  );
}

/** The "All members" or "All articles" link over a single one. */
const BackLink = () => <Bone className="my-3 h-5 w-28" />;

export const MemberPageSkeleton = () => (
  <Loading>
    <BackLink />
    <MemberSkeleton />
  </Loading>
);

export const ArticlePageSkeleton = () => (
  <Loading>
    <BackLink />
    <ArticleSkeleton />
  </Loading>
);

const lists: Record<string, React.ReactNode> = {
  content: <TableSkeleton lead="cover" checkbox />,
  users: <TableSkeleton lead="avatar" checkbox />,
  contacts: <MessagesSkeleton />,
  subscriptions: <TableSkeleton />,
};

const others: Record<string, React.ReactNode> = {
  "": <OverviewSkeleton />,
  "super-admin": <AdminsSkeleton />,
  settings: <SettingsSkeleton />,
};

/** The whole of the page at this address, its title included. */
function PageSkeleton({ pathname }: { pathname: string }) {
  const [page = "", id] = pathname
    .slice(ADMIN_PATH.length)
    .split("/")
    .filter(Boolean);
  if (id && page === "users") return <MemberPageSkeleton />;
  if (id && page === "content") return <ArticlePageSkeleton />;

  return (
    <Loading>
      <Bone className="h-11 w-44" />
      {lists[page] && (
        <div className="mt-6 space-y-5">
          <div className="flex h-12 items-center gap-6 overflow-hidden border-b border-gray-300">
            {times(4).map((i) => (
              <Bone key={i} className="h-5 w-20" />
            ))}
          </div>
          <Bone className="h-12 w-full rounded-lg sm:w-80" />
        </div>
      )}
      {lists[page] ?? others[page]}
    </Loading>
  );
}

/** The admin menu and the page, while the session is being checked. */
export function ShellSkeleton({ pathname }: { pathname: string }) {
  return (
    <div className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <div
        aria-hidden
        className="sticky top-0 z-40 bg-[#2a0a03] lg:flex lg:h-dvh lg:flex-col"
      >
        <div className="flex h-16 items-center gap-3 px-4 lg:h-20 lg:px-6">
          <Bone className="h-9 w-9 rounded-lg bg-white/15" />
          <Bone className="h-5 w-28 bg-white/15" />
        </div>
        <div className="hidden space-y-1 p-3 lg:block">
          {times(7).map((i) => (
            <div key={i} className="flex h-11 items-center gap-3 px-3">
              <Bone className="h-5 w-5 bg-white/15" />
              <Bone className="h-4 w-24 bg-white/15" />
            </div>
          ))}
        </div>
      </div>
      <main className="min-w-0 px-4 pb-20 pt-8 sm:px-6 lg:px-10 lg:pt-10">
        <div className="mx-auto max-w-6xl">
          <PageSkeleton pathname={pathname} />
        </div>
      </main>
    </div>
  );
}
