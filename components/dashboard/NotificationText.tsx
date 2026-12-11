import Link from "next/link";
import { dateFormat } from "@/lib/dates";

export interface Notification {
  _id: string;
  message: string;
  read: boolean;
  link?: string;
  /** False when it is about an article that is no longer public. */
  blogAvailable?: boolean;
  createdAt: string;
}

interface NotificationTextProps {
  notification: Notification;
  onOpen?: () => void;
}

export default function NotificationText({
  notification: { message, read, link, blogAvailable, createdAt },
  onOpen,
}: NotificationTextProps) {
  return (
    <>
      <p
        className={`break-words ${read ? "text-gray-700" : "font-medium text-gray-900"}`}
      >
        {!read && <span className="sr-only">New: </span>}
        {link && blogAvailable !== false ? (
          <Link
            href={link}
            onClick={onOpen}
            className="underline-offset-4 hover:text-orange-700 hover:underline"
          >
            {message}
          </Link>
        ) : (
          message
        )}
      </p>
      <p className="mt-0.5 text-sm text-gray-600">
        {dateFormat.format(new Date(createdAt))}
        {blogAvailable === false && ", no longer available"}
      </p>
    </>
  );
}
