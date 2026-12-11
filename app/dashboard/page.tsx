"use client";

import Link from "next/link";
import Avatar from "@/components/articles/Avatar";
import ArticleRow, { type MyArticles } from "@/components/dashboard/ArticleRow";
import NotificationText, {
  type Notification,
} from "@/components/dashboard/NotificationText";
import {
  LoadFailed,
  primaryButton,
  textLink,
} from "@/components/dashboard/ui";
import {
  ArticleRowsSkeleton,
  NotificationRowsSkeleton,
  StatsSkeleton,
} from "@/components/dashboard/skeletons";
import { useAuth } from "@/hooks/useAuth";
import { Loading } from "@/components/Bones";
import { useLoad } from "@/hooks/useLoad";

const RECENT = 5;

export default function DashboardPage() {
  const { user } = useAuth();
  const articles = useLoad<MyArticles>(`/api/blogs/my-blogs?limit=${RECENT}`);
  const activity = useLoad<{ notifications: Notification[] }>(
    `/api/notifications?limit=${RECENT}`,
  );
  const stats = articles.data?.stats;
  const recent = activity.data?.notifications;

  if (!user) return null;

  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar name={user.name} src={user.avatar} size={64} />
          <h1 className="min-w-0 break-words font-display text-3xl text-gray-900 sm:text-4xl">
            {user.name}
          </h1>
        </div>
        <Link
          href="/write-blog"
          className={`w-full sm:w-auto ${primaryButton}`}
        >
          Write an article
        </Link>
      </header>

      {articles.loading && <StatsSkeleton />}
      {stats && stats.totalBlogs > 0 && (
        <dl className="mt-10 grid grid-cols-2 gap-8 sm:grid-cols-4">
          {[
            ["Published", stats.publishedBlogs],
            ["Views", stats.totalViews],
            ["Likes", stats.totalLikes],
            ["Comments", stats.totalComments],
          ].map(([name, value]) => (
            <div key={name} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 text-gray-600">{name}</dt>
              <dd className="font-display text-4xl tabular-nums text-gray-900">
                {value.toLocaleString("en-IN")}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-12 grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section aria-labelledby="latest">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 id="latest" className="font-display text-2xl text-gray-900">
              Your latest articles
            </h2>
            {stats && stats.totalBlogs > RECENT && (
              <Link href="/dashboard/blogs" className={textLink}>
                All {stats.totalBlogs}
              </Link>
            )}
          </div>
          {articles.loading && (
            <Loading>
              <ArticleRowsSkeleton rows={RECENT} className="mt-4" />
            </Loading>
          )}
          {articles.error && (
            <LoadFailed message={articles.error} retry={articles.reload} />
          )}
          {articles.data?.blogs.length === 0 && (
            <p className="mt-4 max-w-prose text-gray-600">
              You have not written anything yet. Your articles will show here,
              with their views, likes and comments.{" "}
              <Link href="/write-blog" className={textLink}>
                Write your first article
              </Link>
            </p>
          )}
          {!!articles.data?.blogs.length && (
            <ul className="mt-4 divide-y divide-gray-200 border-y border-gray-200">
              {articles.data.blogs.map((article) => (
                <ArticleRow key={article._id} article={article} />
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="activity">
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 id="activity" className="font-display text-2xl text-gray-900">
              Recent activity
            </h2>
            {!!recent?.length && (
              <Link href="/dashboard/notifications" className={textLink}>
                See all
              </Link>
            )}
          </div>
          {activity.loading && (
            <Loading>
              <NotificationRowsSkeleton rows={RECENT} className="mt-4" />
            </Loading>
          )}
          {activity.error && (
            <LoadFailed message={activity.error} retry={activity.reload} />
          )}
          {recent?.length === 0 && (
            <p className="mt-4 text-gray-600">
              Likes, comments and new followers will show here.
            </p>
          )}
          {!!recent?.length && (
            <ul className="mt-4 divide-y divide-gray-200 border-y border-gray-200">
              {recent.map((item) => (
                <li key={item._id} className="py-3.5">
                  <NotificationText notification={item} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
