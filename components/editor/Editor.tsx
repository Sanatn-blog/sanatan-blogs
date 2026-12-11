"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import TextArea from "@/components/TextArea";
import { hasHindi } from "@/components/articles/ArticleBody";
import Field, { controlClass } from "@/components/auth/Field";
import {
  Filters,
  PageTitle,
  primaryButton,
  quietButton,
  secondaryButton,
  textLink,
} from "@/components/dashboard/ui";
import {
  CATEGORIES,
  LIMITS,
  articleProblems,
  type ArticleProblems,
} from "@/lib/articleRules";
import { callApi } from "@/lib/callApi";
import { sameArticle, type ArticleForm, type SavedArticle } from "./article";
import { backupKey, readBackup, removeBackup, writeBackup } from "./backup";
import ContentField from "./ContentField";
import CoverField from "./CoverField";
import FormattingHelp from "./FormattingHelp";
import Preview from "./Preview";
import TagsField from "./TagsField";

const timeFormat = new Intl.DateTimeFormat("en-IN", { timeStyle: "short" });
const momentFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
});

const views = [
  ["write", "Write"],
  ["preview", "Preview"],
] as const;

const Count = ({ text, limit }: { text: string; limit: number }) => (
  <span className="tabular-nums text-gray-600">
    {text.length}/{limit}
  </span>
);

/** Text left over from an earlier visit. It is already back in the form. */
function RestoredNote({
  time,
  onKeep,
  onDiscard,
}: {
  time: number;
  onKeep: () => void;
  onDiscard: () => void;
}) {
  const [asking, setAsking] = useState(false);
  return (
    <div
      role="status"
      className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 rounded-lg bg-orange-50 px-4 py-2 text-gray-900"
    >
      <p className="py-1.5">
        {asking
          ? "Discard this text for good?"
          : `We brought back what you wrote on ${momentFormat.format(time)} and had not saved.`}
      </p>
      <div className="flex gap-5">
        {asking ? (
          <>
            <button
              type="button"
              onClick={onDiscard}
              className="min-h-11 text-sm font-semibold text-red-700 underline-offset-4 hover:underline"
            >
              Yes, discard
            </button>
            <button
              type="button"
              onClick={() => setAsking(false)}
              className={quietButton}
            >
              Cancel
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={onKeep}
              className={`min-h-11 text-sm ${textLink}`}
            >
              Keep it
            </button>
            <button
              type="button"
              onClick={() => setAsking(true)}
              className={quietButton}
            >
              Discard
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function Editor({
  article,
  user,
  onCreated,
}: {
  article: SavedArticle;
  user: { _id: string; name: string; role: string };
  /** The first save gives the article its id. */
  onCreated: (id: string) => void;
}) {
  const router = useRouter();
  const [id, setId] = useState(article.id);
  const [status, setStatus] = useState(article.status);
  const [saved, setSaved] = useState(article.form);
  const [savedAt, setSavedAt] = useState<number>();

  const key = backupKey(user._id, id);
  const [restored, setRestored] = useState(() => {
    const backup = readBackup(key);
    return backup && !sameArticle(backup.form, article.form) ? backup : null;
  });
  const [form, setForm] = useState(restored?.form ?? article.form);

  const [view, setView] = useState<"write" | "preview">("write");
  const [problems, setProblems] = useState<ArticleProblems>({});
  const [saving, setSaving] = useState<string>();
  const [error, setError] = useState("");
  const [coverBusy, setCoverBusy] = useState(false);
  const [unpublishing, setUnpublishing] = useState(false);
  const leaving = useRef(false);
  // A quick second press must not create the article twice.
  const busy = useRef(false);

  const published = status === "published";
  const banned = status === "banned";
  const changed = !sameArticle(form, saved);

  const set = (change: Partial<ArticleForm>) => {
    setForm((form) => ({ ...form, ...change }));
    setError("");
    setProblems((problems) => {
      const left = { ...problems };
      for (const field of Object.keys(change)) {
        delete left[field as keyof ArticleProblems];
      }
      return left;
    });
  };
  const setSeo = (change: Partial<ArticleForm["seo"]>) =>
    setForm((form) => ({ ...form, seo: { ...form.seo, ...change } }));

  useEffect(() => {
    if (!changed) {
      removeBackup(key);
      return;
    }
    writeBackup(key, form);
    const warn = (event: BeforeUnloadEvent) => {
      if (!leaving.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed, form, key]);

  // Keeps the line being written, and fields reached with Tab, clear of the
  // bars at the top and the bottom.
  useEffect(() => {
    const { style } = document.documentElement;
    style.scrollPadding = "8rem 0 6rem";
    return () => {
      style.scrollPadding = "";
    };
  }, []);

  const save = async (next: "draft" | "published" | "banned") => {
    if (busy.current || coverBusy) return;
    setError("");
    setUnpublishing(false);

    const found = articleProblems(form, next === "published");
    setProblems(found);
    const first = (["title", "content", "category", "excerpt"] as const).find(
      (field) => found[field],
    );
    if (first) {
      flushSync(() => setView("write"));
      document.getElementById(first)?.focus();
      return;
    }

    busy.current = true;
    setSaving(next);
    try {
      const { blog } = await callApi<{ blog: { _id: string } }>(
        id ? `/api/blogs/${id}` : "/api/blogs",
        id ? "PUT" : "POST",
        { ...form, status: next },
      );
      // What was sent. Anything typed since then still counts as unsaved.
      setSaved(form);
      setSavedAt(Date.now());
      setStatus(next);
      setRestored(null);
      removeBackup(key);
      if (next === "published") {
        leaving.current = true;
        toast.success(
          published ? "Your article is updated" : "Your article is published",
        );
        router.push(`/blogs/${blog._id}`);
        // Drop any copy from before this edit that the browser still holds.
        router.refresh();
        return;
      }
      if (!id) {
        setId(blog._id);
        onCreated(blog._id);
      }
    } catch (error) {
      setError((error as Error).message);
    } finally {
      busy.current = false;
      setSaving(undefined);
    }
  };

  // Saving must not turn a published article into a draft or the other way.
  const keepStatus = published ? "published" : banned ? "banned" : "draft";
  const saveRef = useRef(() => {});
  useEffect(() => {
    saveRef.current = () => save(keepStatus);
  });
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        saveRef.current();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const problemCount = Object.keys(problems).length;
  const state = saving
    ? "Saving…"
    : coverBusy
      ? "Uploading your cover picture…"
      : changed
        ? published
          ? "Changes not published yet"
          : "Changes not saved yet"
        : savedAt
          ? `Saved at ${timeFormat.format(savedAt)}`
          : published
            ? "Published"
            : id
              ? "Saved"
              : "";

  return (
    <>
      <PageTitle title={id ? "Edit article" : "Write an article"}>
        <Filters
          label="View"
          options={views}
          value={view}
          onChange={(view) => {
            setView(view);
            window.scrollTo({ top: 0 });
          }}
        />
      </PageTitle>

      {banned && (
        <p className="mt-6 rounded-lg bg-orange-50 px-4 py-3 text-gray-900">
          An admin took this article off the site. You can still change it, but
          only an admin can put it back.
        </p>
      )}
      {restored && (
        <RestoredNote
          time={restored.time}
          onKeep={() => setRestored(null)}
          onDiscard={() => {
            setForm(saved);
            setProblems({});
            setRestored(null);
          }}
        />
      )}

      {view === "preview" && (
        <div className="pb-16 pt-10">
          <Preview article={form} author={user.name} />
        </div>
      )}

      {/* Stays in the page during the preview, to keep the undo history. */}
      <div
        hidden={view === "preview"}
        className="grid gap-x-12 gap-y-10 pb-12 pt-8 lg:grid-cols-[minmax(0,1fr)_20rem] [&[hidden]]:hidden"
      >
        <div className="min-w-0 space-y-6">
          <Field
            id="title"
            label="Title"
            lang={hasHindi(form.title) ? "hi" : undefined}
            value={form.title}
            maxLength={LIMITS.title}
            autoComplete="off"
            error={problems.title}
            onChange={(title) => set({ title })}
            inputClassName="h-16 font-display text-2xl sm:text-3xl"
          />
          <ContentField
            value={form.content}
            onChange={(content) => set({ content })}
            error={problems.content}
          />
          <FormattingHelp />
        </div>

        <div className="max-w-xl space-y-8 lg:max-w-none">
          <div>
            <label
              htmlFor="category"
              className="mb-1.5 block text-sm font-medium text-gray-900"
            >
              Category
            </label>
            <select
              id="category"
              value={form.category}
              onChange={(event) => set({ category: event.target.value })}
              aria-invalid={!!problems.category}
              aria-describedby={problems.category ? "category-note" : undefined}
              className={`${controlClass(!!problems.category)} text-base`}
            >
              <option value="">Choose a category</option>
              {CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
            {problems.category && (
              <p
                id="category-note"
                role="alert"
                className="mt-1.5 text-sm text-red-700"
              >
                {problems.category}
              </p>
            )}
          </div>
          <TextArea
            id="excerpt"
            label="Summary"
            lang={hasHindi(form.excerpt) ? "hi" : undefined}
            labelAside={<Count text={form.excerpt} limit={LIMITS.excerpt} />}
            hint="One or two sentences, shown under the title and in lists."
            value={form.excerpt}
            rows={4}
            maxLength={LIMITS.excerpt}
            error={problems.excerpt}
            onChange={(excerpt) => set({ excerpt })}
          />
          <CoverField
            value={form.featuredImage}
            onChange={(featuredImage) => set({ featuredImage })}
            busy={coverBusy}
            onBusy={setCoverBusy}
          />
          <TagsField
            value={form.tags}
            category={form.category}
            onChange={(tags) => set({ tags })}
          />
          <details className="border-y border-gray-200">
            <summary className="min-h-12 cursor-pointer py-3 font-medium text-gray-900 focus-visible:outline-2 focus-visible:outline-orange-600">
              Search engine details
            </summary>
            <div className="space-y-5 pb-6">
              <p className="text-sm text-gray-600">
                Optional. Google uses your title and summary if you leave these
                empty.
              </p>
              <Field
                id="seo-title"
                label="Title for search"
                labelAside={
                  <Count text={form.seo.title} limit={LIMITS.seoTitle} />
                }
                value={form.seo.title}
                maxLength={LIMITS.seoTitle}
                onChange={(title) => setSeo({ title })}
              />
              <TextArea
                id="seo-description"
                label="Description for search"
                labelAside={
                  <Count
                    text={form.seo.description}
                    limit={LIMITS.seoDescription}
                  />
                }
                value={form.seo.description}
                rows={3}
                maxLength={LIMITS.seoDescription}
                onChange={(description) => setSeo({ description })}
              />
              <Field
                id="seo-keywords"
                label="Keywords"
                hint="Separate them with commas."
                value={form.seo.keywords}
                onChange={(keywords) => setSeo({ keywords })}
              />
            </div>
          </details>
        </div>
      </div>

      <div className="sticky bottom-0 z-20 -mx-4 border-t border-gray-200 bg-white px-4 py-3 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        {unpublishing ? (
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <p className="text-gray-900">
              Take this article off the site? Readers will not see it until you
              publish it again.
            </p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setUnpublishing(false)}
                className={secondaryButton}
              >
                Keep it published
              </button>
              <button
                type="button"
                onClick={() => save("draft")}
                className={secondaryButton}
              >
                Move to drafts
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <p
              role={error ? "alert" : "status"}
              className={`text-sm ${error || problemCount ? "text-red-700" : "text-gray-600"}`}
            >
              {error
                ? `${error} Your text is still here.`
                : problemCount
                  ? "Some details are missing. They are marked in red."
                  : state}
            </p>
            <div className="ml-auto flex items-center gap-3">
              {banned ? (
                <button
                  type="button"
                  onClick={() => save("banned")}
                  disabled={!!saving || coverBusy}
                  className={primaryButton}
                >
                  Save changes
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      published ? setUnpublishing(true) : save("draft")
                    }
                    disabled={!!saving || coverBusy}
                    className={`min-h-12 ${secondaryButton}`}
                  >
                    {published ? "Move to drafts" : "Save draft"}
                  </button>
                  <button
                    type="button"
                    onClick={() => save("published")}
                    disabled={!!saving || coverBusy}
                    className={primaryButton}
                  >
                    {published ? "Update" : "Publish"}
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
