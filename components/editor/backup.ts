import { emptyArticle, type ArticleForm } from "./article";

/**
 * Keeps unsaved text in this browser, so that closing the tab, losing the
 * connection or an ended session does not cost anyone their article.
 */

interface Backup {
  time: number;
  form: ArticleForm;
}

export const backupKey = (userId: string, articleId?: string) =>
  `unsavedArticle:${userId}:${articleId || "new"}`;

export function readBackup(key: string): Backup | null {
  try {
    const backup = JSON.parse(localStorage.getItem(key) || "null");
    if (!backup?.form) return null;
    return { ...backup, form: { ...emptyArticle.form, ...backup.form } };
  } catch {
    return null;
  }
}

/** False when the browser has no room or does not allow it. */
export function writeBackup(key: string, form: ArticleForm) {
  try {
    localStorage.setItem(key, JSON.stringify({ time: Date.now(), form }));
    return true;
  } catch {
    return false;
  }
}

export function removeBackup(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Nothing was kept either.
  }
}
