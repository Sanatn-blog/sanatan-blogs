import { callApi } from "./callApi";

/** What an admin can do to articles, and how it reads once it is done. */
export const articleActions = {
  publish: "published",
  unpublish: "moved to drafts",
  archive: "archived",
  ban: "blocked",
  unban: "unblocked and moved to drafts",
  delete: "deleted",
};

export type ArticleAction = keyof typeof articleActions;

export const changeArticles = (action: ArticleAction, ids: string[]) =>
  // On its own, publishing also tells the author.
  action === "publish" && ids.length === 1
    ? callApi(`/api/admin/blogs/${ids[0]}/publish`, "POST")
    : callApi("/api/admin/blogs/bulk-action", "POST", { action, blogIds: ids });
