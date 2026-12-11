"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import NotificationText, {
  type Notification,
} from "@/components/dashboard/NotificationText";
import Pager from "@/components/dashboard/Pager";
import {
  Filters,
  LoadFailed,
  PageTitle,
  quietButton,
  secondaryButton,
} from "@/components/dashboard/ui";
import { NotificationRowsSkeleton } from "@/components/dashboard/skeletons";
import { Loading } from "@/components/Bones";
import { useLoad } from "@/hooks/useLoad";
import { notificationsChanged } from "@/hooks/useNotifications";
import { callApi } from "@/lib/callApi";

const API = "/api/notifications";

interface NotificationList {
  notifications: Notification[];
  pagination: { total: number; totalPages: number };
  unreadCount: number;
}

export default function NotificationsPage() {
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useLoad<NotificationList>(
    `${API}?limit=20&page=${page}&unreadOnly=${filter === "unread"}`,
  );
  // Changes made here since the list loaded, shown without loading it again.
  const [read, setRead] = useState<ReadonlySet<string>>(new Set());
  const [removed, setRemoved] = useState<ReadonlySet<string>>(new Set());

  const act = async (action: Promise<unknown>, done: () => void) => {
    try {
      await action;
      done();
      notificationsChanged();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const markRead = (id: string) =>
    act(callApi(API, "PUT", { notificationIds: [id] }), () =>
      setRead((ids) => new Set(ids).add(id)),
    );
  const remove = (id: string) =>
    act(callApi(`${API}?id=${id}`, "DELETE"), () =>
      setRemoved((ids) => new Set(ids).add(id)),
    );

  const shown = data?.notifications
    .filter(({ _id }) => !removed.has(_id))
    .map((item) => (read.has(item._id) ? { ...item, read: true } : item));

  return (
    <div className="max-w-3xl">
      <PageTitle title="Notifications">
        {!!data?.unreadCount && (
          <button
            type="button"
            onClick={() =>
              act(callApi(API, "PUT", { markAll: true }), () => {
                setPage(1);
                reload();
              })
            }
            className={secondaryButton}
          >
            Mark all as read
          </button>
        )}
      </PageTitle>

      <div className="mt-6">
        <Filters
          label="Show"
          options={[
            ["all", "All"],
            ["unread", "Unread"],
          ]}
          value={filter}
          onChange={(value) => {
            setFilter(value);
            setPage(1);
          }}
        />
      </div>

      {loading && (
        <Loading>
          <NotificationRowsSkeleton rows={8} />
        </Loading>
      )}
      {error && <LoadFailed message={error} retry={reload} />}
      {shown?.length === 0 && (
        <p className="mt-6 text-gray-600">
          {filter === "unread"
            ? "Nothing new."
            : "Likes, comments and new followers will show here."}
        </p>
      )}
      {!!shown?.length && (
        <>
          <ul className="mt-6 divide-y divide-gray-200 border-y border-gray-200">
            {shown.map((item) => (
              <li
                key={item._id}
                className="flex flex-wrap items-start justify-between gap-x-6 py-4 sm:flex-nowrap"
              >
                <div className="min-w-0 basis-full sm:basis-auto">
                  <NotificationText
                    notification={item}
                    onOpen={() => !item.read && markRead(item._id)}
                  />
                </div>
                <div className="flex shrink-0 gap-5">
                  {!item.read && (
                    <button
                      type="button"
                      onClick={() => markRead(item._id)}
                      className={quietButton}
                    >
                      Mark as read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => remove(item._id)}
                    aria-label={`Delete: ${item.message}`}
                    className={quietButton}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-gray-600">
            Notifications are kept for 30 days.
          </p>
        </>
      )}
      {data && (
        <Pager
          page={page}
          totalPages={data.pagination.totalPages}
          onChange={setPage}
        />
      )}
    </div>
  );
}
