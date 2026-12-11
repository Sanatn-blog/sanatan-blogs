"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import AccountNotice, { Notice } from "@/components/dashboard/AccountNotice";
import { LoadFailed, PageTitle, Skeleton } from "@/components/dashboard/ui";
import { useAuth } from "@/hooks/useAuth";
import { useLoad } from "@/hooks/useLoad";
import { emptyArticle, toSavedArticle, type LoadedArticle } from "./article";
import Editor from "./Editor";

type EditorProps = Omit<React.ComponentProps<typeof Editor>, "article">;

function LoadedEditor({ id, ...props }: EditorProps & { id: string }) {
  const { data, error, reload } = useLoad<
    LoadedArticle | { blog: LoadedArticle }
  >(`/api/blogs/${encodeURIComponent(id)}`);

  if (!data) {
    return (
      <>
        <PageTitle title="Edit article" />
        {error ? (
          <LoadFailed
            message={
              error === "Blog not found"
                ? "This article was not found. It may have been deleted."
                : error
            }
            retry={reload}
          />
        ) : (
          <Skeleton rows={5} />
        )}
      </>
    );
  }

  const article = "blog" in data ? data.blog : data;
  const isAdmin = ["admin", "super_admin"].includes(props.user.role);
  if (article.author?._id !== props.user._id && !isAdmin) {
    return (
      <Notice
        title="This is not your article"
        text="Only its writer can change it."
        link={{ href: "/dashboard/blogs", label: "See your articles" }}
      />
    );
  }
  return <Editor article={toSavedArticle(article)} {...props} />;
}

/** Opens the editor for a new article, or for the one in ?edit=. */
export default function Workspace() {
  const { user, loading } = useAuth();
  const editId = useSearchParams().get("edit");

  // `load` is what the open editor started from; `id` is what it edits now.
  // They differ once a new article has been saved for the first time, and the
  // address follows a moment later.
  const [open, setOpen] = useState({
    key: 0,
    load: editId,
    id: editId,
    inAddress: true,
  });
  if (editId === open.id) {
    if (!open.inAddress) setOpen({ ...open, inAddress: true });
  } else if (open.inAddress) {
    setOpen({ key: open.key + 1, load: editId, id: editId, inAddress: true });
  }

  if (loading) return <Skeleton rows={5} />;
  if (user?.status !== "approved") {
    return (
      <AccountNotice
        user={user}
        title="Log in to write an article"
        text="You need an account to write. Articles you start are kept as drafts until you publish them."
      />
    );
  }

  const props = {
    user,
    onCreated: (id: string) => {
      setOpen((open) => ({ ...open, id, inAddress: false }));
      window.history.replaceState(null, "", `/write-blog?edit=${id}`);
    },
  };
  return open.load ? (
    <LoadedEditor key={open.key} id={open.load} {...props} />
  ) : (
    <Editor key={open.key} article={emptyArticle} {...props} />
  );
}
