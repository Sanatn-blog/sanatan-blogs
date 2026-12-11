"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { controlClass } from "@/components/auth/Field";
import { useAuth } from "@/hooks/useAuth";
import Avatar from "./Avatar";

interface Comment {
  _id: string;
  content: string;
  author: { _id: string; name: string; avatar?: string } | null;
  createdAt: string;
  replies?: Comment[];
}

const MAX_LENGTH = 1000;
const PAGE_SIZE = 10;

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

const textButton =
  "min-h-10 font-medium text-gray-600 underline-offset-4 hover:text-gray-900 hover:underline disabled:opacity-60";

/** Calls the comments API. Throws an Error with a message fit to show. */
async function callApi(url: string, method: string, body?: object) {
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        ...(body && { "Content-Type": "application/json" }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error("Could not connect. Check your connection and try again.");
  }
  if (response.status === 401) {
    throw new Error("Your session has ended. Log in again to continue.");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data;
}

interface CommentFormProps {
  label: string;
  submitLabel: string;
  initial?: string;
  autoFocus?: boolean;
  onSubmit: (content: string) => Promise<void>;
  onCancel?: () => void;
}

function CommentForm({
  label,
  submitLabel,
  initial = "",
  autoFocus,
  onSubmit,
  onCancel,
}: CommentFormProps) {
  const id = useId();
  const [content, setContent] = useState(initial);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!content.trim()) {
      setError("Write something first.");
      return;
    }
    setSending(true);
    setError("");
    try {
      await onSubmit(content.trim());
      setContent("");
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <div className="mb-1.5 flex items-baseline justify-between gap-4 text-sm">
        <label htmlFor={id} className="font-medium text-gray-900">
          {label}
        </label>
        <span className="tabular-nums text-gray-600">
          {content.length} / {MAX_LENGTH}
        </span>
      </div>
      <textarea
        id={id}
        rows={3}
        maxLength={MAX_LENGTH}
        autoFocus={autoFocus}
        value={content}
        onChange={(event) => {
          setContent(event.target.value);
          setError("");
        }}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${controlClass(!!error)} block resize-y py-3 text-base`}
      />
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 text-sm text-red-700"
        >
          {error}
        </p>
      )}
      <div className="mt-3 flex items-center gap-5 text-sm">
        <button
          type="submit"
          disabled={sending}
          className="min-h-11 rounded-lg bg-orange-700 px-5 font-semibold text-white transition-colors hover:bg-orange-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 disabled:opacity-60"
        >
          {sending ? "Sending..." : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={textButton}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

interface CommentItemProps {
  comment: Comment;
  user: { _id: string; role: string } | null;
  /** Absent on replies, which cannot be replied to. */
  onReply?: (content: string) => Promise<void>;
  onEdit: (id: string, content: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

function CommentItem({
  comment,
  user,
  onReply,
  onEdit,
  onDelete,
}: CommentItemProps) {
  const [mode, setMode] = useState<"reply" | "edit" | "delete">();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const close = () => setMode(undefined);

  const isOwn = !!user && comment.author?._id === user._id;
  const canDelete =
    isOwn || user?.role === "admin" || user?.role === "super_admin";
  const name = comment.author?.name || "Deleted account";

  const remove = async () => {
    setDeleting(true);
    setError("");
    try {
      await onDelete(comment._id);
    } catch (error) {
      setError((error as Error).message);
      setDeleting(false);
    }
  };

  return (
    <li id={`comment-${comment._id}`} className="scroll-mt-24">
      <div className="flex items-center gap-3">
        <Avatar
          name={name}
          src={comment.author?.avatar}
          size={onReply ? 40 : 32}
        />
        <div className="min-w-0">
          <p className="truncate font-semibold text-gray-900">{name}</p>
          <p className="text-sm text-gray-600">
            {dateFormat.format(new Date(comment.createdAt))}
          </p>
        </div>
      </div>

      {mode === "edit" ? (
        <div className="mt-3">
          <CommentForm
            label="Edit your comment"
            submitLabel="Save"
            initial={comment.content}
            autoFocus
            onSubmit={async (content) => {
              await onEdit(comment._id, content);
              close();
            }}
            onCancel={close}
          />
        </div>
      ) : (
        <p className="mt-3 whitespace-pre-line break-words text-gray-800">
          {comment.content}
        </p>
      )}

      {!mode && user && (
        <div className="mt-1 flex gap-5 text-sm">
          {onReply && (
            <button
              type="button"
              onClick={() => setMode("reply")}
              className={textButton}
            >
              Reply
            </button>
          )}
          {isOwn && (
            <button
              type="button"
              onClick={() => setMode("edit")}
              className={textButton}
            >
              Edit
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              onClick={() => setMode("delete")}
              className={textButton}
            >
              Delete
            </button>
          )}
        </div>
      )}

      {mode === "delete" && (
        <div
          role="group"
          aria-label="Confirm delete"
          className="mt-1 flex flex-wrap items-center gap-x-5 text-sm"
        >
          <span className="text-gray-900">
            {comment.replies?.length
              ? "Delete this comment and its replies?"
              : "Delete this comment?"}
          </span>
          <button
            type="button"
            autoFocus
            onClick={remove}
            disabled={deleting}
            className="min-h-10 font-semibold text-red-700 underline-offset-4 hover:underline disabled:opacity-60"
          >
            {deleting ? "Deleting..." : "Delete"}
          </button>
          <button
            type="button"
            onClick={close}
            disabled={deleting}
            className={textButton}
          >
            Cancel
          </button>
          {error && (
            <p role="alert" className="w-full text-red-700">
              {error}
            </p>
          )}
        </div>
      )}

      {mode === "reply" && onReply && (
        <div className="mt-4">
          <CommentForm
            label={`Reply to ${name}`}
            submitLabel="Reply"
            autoFocus
            onSubmit={async (content) => {
              await onReply(content);
              close();
            }}
            onCancel={close}
          />
        </div>
      )}

      {!!comment.replies?.length && (
        <ul className="mt-5 space-y-6 border-l border-gray-200 pl-5 sm:ml-5 sm:pl-8">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply._id}
              comment={reply}
              user={user}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function Comments({
  articleId,
  initialTotal,
}: {
  articleId: string;
  initialTotal: number;
}) {
  const { user, loading: authPending } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [total, setTotal] = useState(initialTotal);
  const [status, setStatus] = useState<"loading" | "idle" | "failed">(
    "loading",
  );
  const [complete, setComplete] = useState(false);
  const loaded = useRef<Comment[]>([]);
  const api = `/api/blogs/${articleId}/comments`;

  const update = useCallback((next: Comment[]) => {
    loaded.current = next;
    setComments(next);
  }, []);

  /** Resolves to whether there may be more comments after these. */
  const loadMore = useCallback(async () => {
    setStatus("loading");
    try {
      // Posting and deleting shift the server's pages, so start from the page
      // that holds the next comment and skip over any that are shown already.
      let page = Math.floor(loaded.current.length / PAGE_SIZE) + 1;
      while (true) {
        const response = await fetch(`${api}?page=${page}&limit=${PAGE_SIZE}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();

        const known = new Set(loaded.current.map((comment) => comment._id));
        const fresh = (data.comments as Comment[]).filter(
          (comment) => !known.has(comment._id),
        );
        const atEnd = page >= data.pagination.pages;
        if (fresh.length || atEnd) {
          update([...loaded.current, ...fresh]);
          setTotal(data.pagination.total);
          setComplete(atEnd);
          setStatus("idle");
          return !atEnd;
        }
        page++;
      }
    } catch (error) {
      console.error("Comments error:", error);
      setStatus("failed");
      return false;
    }
  }, [api, update]);

  useEffect(() => {
    // Notifications link to a comment, which may be many pages down.
    const target = window.location.hash.match(/^#comment-(.+)$/)?.[1];
    const isLoaded = () =>
      loaded.current.some(
        ({ _id, replies }) =>
          _id === target || replies?.some((reply) => reply._id === target),
      );
    const load = async () => {
      while ((await loadMore()) && target && !isLoaded());
      if (target && isLoaded()) {
        requestAnimationFrame(() =>
          document.getElementById(`comment-${target}`)?.scrollIntoView(),
        );
      }
    };
    load();
  }, [loadMore]);

  const post = async (content: string) => {
    const comment = await callApi(api, "POST", { content });
    update([{ ...comment, replies: [] }, ...loaded.current]);
    setTotal((count) => count + 1);
  };

  const reply = async (parentId: string, content: string) => {
    const created = await callApi(api, "POST", {
      content,
      parentCommentId: parentId,
    });
    update(
      loaded.current.map((comment) =>
        comment._id === parentId
          ? { ...comment, replies: [...(comment.replies || []), created] }
          : comment,
      ),
    );
  };

  const edit = async (id: string, content: string) => {
    await callApi(`${api}/${id}`, "PATCH", { content });
    const apply = (comment: Comment): Comment => ({
      ...comment,
      content: comment._id === id ? content : comment.content,
      replies: comment.replies?.map(apply),
    });
    update(loaded.current.map(apply));
  };

  const remove = async (id: string) => {
    await callApi(`${api}/${id}`, "DELETE");
    if (loaded.current.some((comment) => comment._id === id)) {
      setTotal((count) => Math.max(0, count - 1));
    }
    update(
      loaded.current
        .filter((comment) => comment._id !== id)
        .map((comment) => ({
          ...comment,
          replies: comment.replies?.filter((item) => item._id !== id),
        })),
    );
  };

  return (
    <section
      id="comments"
      aria-labelledby="comments-heading"
      className="scroll-mt-20"
    >
      <h2
        id="comments-heading"
        className="font-display text-3xl text-gray-900"
      >
        {total === 0
          ? "Comments"
          : `${total} ${total === 1 ? "comment" : "comments"}`}
      </h2>

      <div className="mt-6">
        {user ? (
          <CommentForm
            label="Your comment"
            submitLabel="Post comment"
            onSubmit={post}
          />
        ) : (
          !authPending && (
            <p className="text-gray-700">
              <Link
                href="/login"
                className="font-semibold text-orange-700 underline-offset-4 hover:underline"
              >
                Log in
              </Link>{" "}
              to write a comment.
            </p>
          )
        )}
      </div>

      {comments.length > 0 && (
        <ul className="mt-10 space-y-10">
          {comments.map((comment) => (
            <CommentItem
              key={comment._id}
              comment={comment}
              user={user}
              onReply={(content) => reply(comment._id, content)}
              onEdit={edit}
              onDelete={remove}
            />
          ))}
        </ul>
      )}

      <div role="status" className="mt-8 text-gray-600">
        {status === "loading" && <p>Loading comments...</p>}
        {status === "idle" && comments.length === 0 && (
          <p>No comments yet. Be the first to share your thoughts.</p>
        )}
        {status === "failed" && <p>Comments could not be loaded.</p>}
      </div>
      {(status === "failed" || (status === "idle" && !complete)) && (
        <button
          type="button"
          onClick={loadMore}
          className="mt-3 min-h-11 rounded-lg border border-gray-300 px-5 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
        >
          {status === "failed" ? "Try again" : "Show more comments"}
        </button>
      )}
    </section>
  );
}
