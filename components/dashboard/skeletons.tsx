import { Bone, Loading, times, width } from "@/components/Bones";

/**
 * Grey outlines of the dashboard pages, shown while they load. Each follows
 * the layout of its page, so that little moves when the content arrives.
 */

/** Rows with a line above and below, as all dashboard lists have. */
function Rows({
  rows,
  className = "mt-6",
  children,
}: {
  rows: number;
  className?: string;
  children: (i: number) => React.ReactNode;
}) {
  return (
    <div
      className={`divide-y divide-gray-200 border-y border-gray-200 ${className}`}
    >
      {times(rows).map((i) => (
        <div key={i} className="flex items-center gap-4 py-4">
          {children(i)}
        </div>
      ))}
    </div>
  );
}

export const ArticleRowsSkeleton = ({
  rows,
  className,
}: {
  rows: number;
  className?: string;
}) => (
  <Rows rows={rows} className={className}>
    {(i) => (
      <>
        <div className="min-w-0 flex-1 space-y-2.5">
          <Bone className={`h-5 ${width(i)}`} />
          <Bone className="h-4 w-3/4 max-w-64" />
        </div>
        <Bone className="h-11 w-16 rounded-lg" />
      </>
    )}
  </Rows>
);

export const NotificationRowsSkeleton = ({
  rows,
  className,
}: {
  rows: number;
  className?: string;
}) => (
  <Rows rows={rows} className={className}>
    {(i) => (
      <div className="min-w-0 flex-1 space-y-2.5">
        <Bone className={`h-4 ${i % 2 ? "w-3/5" : "w-4/5"}`} />
        <Bone className="h-3.5 w-24" />
      </div>
    )}
  </Rows>
);

export const PeopleSkeleton = () => (
  <Rows rows={5}>
    {(i) => (
      <>
        <Bone className="h-12 w-12 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2.5">
          <Bone className="h-4 w-32" />
          <Bone className={`h-3.5 ${width(i)}`} />
        </div>
        <Bone className="h-11 w-24 rounded-lg" />
      </>
    )}
  </Rows>
);

export const StatsSkeleton = () => (
  <div className="mt-10 grid grid-cols-2 gap-8 sm:grid-cols-4">
    {times(4).map((i) => (
      <div key={i}>
        <Bone className="h-10 w-16" />
        <Bone className="mt-2 h-5 w-20" />
      </div>
    ))}
  </div>
);

export const CardsSkeleton = () => (
  <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
    {times(6).map((i) => (
      <div key={i}>
        <Bone className="aspect-[3/2] w-full rounded-lg" />
        <Bone className="mt-4 h-4 w-20" />
        <Bone className="mt-3 h-5 w-full" />
        <Bone className={`mt-2 h-5 ${width(i)}`} />
        <Bone className="mt-4 h-4 w-32" />
      </div>
    ))}
  </div>
);

export const SettingsSkeleton = () => (
  <>
    {[0, 4, 1].map((fields) => (
      <div
        key={fields}
        className="grid gap-x-12 gap-y-6 border-t border-gray-200 py-10 lg:grid-cols-[16rem_minmax(0,36rem)]"
      >
        <div>
          <Bone className="h-7 w-32" />
          {fields > 0 && <Bone className="mt-3 h-4 w-48" />}
        </div>
        {fields === 0 ? (
          <div className="flex items-center gap-5">
            <Bone className="h-24 w-24 rounded-full" />
            <Bone className="h-11 w-36 rounded-lg" />
          </div>
        ) : (
          <div className="space-y-5">
            {times(fields).map((i) => (
              <div key={i}>
                <Bone className="mb-2 h-4 w-24" />
                <Bone className="h-12 w-full rounded-lg" />
              </div>
            ))}
            <Bone className="h-12 w-36 rounded-lg" />
          </div>
        )}
      </div>
    ))}
  </>
);

const Title = () => <Bone className="h-10 w-48" />;

const FilterButtons = ({ n }: { n: number }) => (
  <div className="flex flex-wrap gap-2">
    {times(n).map((i) => (
      <Bone key={i} className="h-10 w-20 rounded-full" />
    ))}
  </div>
);

const pages: Record<string, React.ReactNode> = {
  "/dashboard": (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
        <div className="flex items-center gap-4">
          <Bone className="h-16 w-16 rounded-full" />
          <Bone className="h-9 w-44" />
        </div>
        <Bone className="h-12 w-full rounded-lg sm:w-40" />
      </div>
      <StatsSkeleton />
      <div className="mt-12 grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div>
          <Bone className="h-8 w-48" />
          <ArticleRowsSkeleton rows={5} className="mt-4" />
        </div>
        <div>
          <Bone className="h-8 w-40" />
          <NotificationRowsSkeleton rows={5} className="mt-4" />
        </div>
      </div>
    </>
  ),
  "/dashboard/blogs": (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Title />
        <Bone className="h-12 w-full rounded-lg sm:w-40" />
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <FilterButtons n={4} />
        <Bone className="h-12 w-full rounded-lg sm:w-96" />
      </div>
      <ArticleRowsSkeleton rows={6} />
    </>
  ),
  "/dashboard/bookmarks": (
    <>
      <Title />
      <CardsSkeleton />
    </>
  ),
  "/dashboard/notifications": (
    <div className="max-w-3xl">
      <Title />
      <div className="mt-6">
        <FilterButtons n={2} />
      </div>
      <NotificationRowsSkeleton rows={8} />
    </div>
  ),
  "/dashboard/profile/followers": (
    <div className="max-w-3xl">
      <Title />
      <div className="mt-6">
        <FilterButtons n={2} />
      </div>
      <PeopleSkeleton />
    </div>
  ),
  "/dashboard/settings": (
    <>
      <Title />
      <div className="mt-8">
        <SettingsSkeleton />
      </div>
    </>
  ),
};

/** The dashboard menu and the page at this address, while the login is checked. */
export function DashboardSkeleton({ pathname }: { pathname: string }) {
  return (
    <Loading>
      <div className="flex flex-wrap gap-x-6 border-b border-gray-200 pb-2">
        {["w-16", "w-14", "w-12", "w-18", "w-24", "w-16", "w-24"].map(
          (size, i) => (
            <div key={i} className="flex h-11 items-center">
              <Bone className={`h-4 ${size}`} />
            </div>
          ),
        )}
      </div>
      <div className="pt-8 sm:pt-10">{pages[pathname]}</div>
    </Loading>
  );
}
