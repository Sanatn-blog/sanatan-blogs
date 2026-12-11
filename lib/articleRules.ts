/** What an article may contain. Used by the editor, the APIs and the model. */

export const CATEGORIES = [
  "Technology",
  "Spirituality",
  "Culture",
  "Philosophy",
  "Health",
  "Education",
  "Lifestyle",
  "Art",
  "Science",
  "Politics",
  "Environment",
  "Other",
];

export const LIMITS = {
  title: 200,
  excerpt: 300,
  tags: 10,
  tag: 30,
  seoTitle: 60,
  seoDescription: 160,
};

const WORDS_PER_MINUTE = 200;

export const countWords = (text: string) =>
  text.trim() ? text.trim().split(/\s+/).length : 0;

export const readingTime = (content: string) =>
  Math.ceil(countWords(content) / WORDS_PER_MINUTE);

/** Lowercase, without a leading # and extra spaces. */
export const cleanTag = (tag: string) =>
  tag.trim().replace(/^#+/, "").trim().replace(/\s+/g, " ").toLowerCase();

/** Hindi tags are welcome, so any script counts as letters. */
export const isTag = (tag: string) =>
  tag.length <= LIMITS.tag && /^[\p{L}\p{N}\p{M} -]+$/u.test(tag);

interface ArticleText {
  title?: string | null;
  excerpt?: string | null;
  content?: string | null;
  category?: string | null;
}

export type ArticleProblems = Partial<Record<keyof ArticleText, string>>;

/**
 * What has to be put right, by field. A draft only needs a title, so that
 * unfinished work can be saved.
 */
export function articleProblems(
  { title, excerpt, content, category }: ArticleText,
  publishing: boolean,
): ArticleProblems {
  const problems: ArticleProblems = {};
  const name = title?.trim() || "";
  const summary = excerpt?.trim() || "";

  if (name.length < 3 || !/[\p{L}\p{N}]/u.test(name)) {
    problems.title = "Give your article a title of at least 3 characters.";
  } else if (name.length > LIMITS.title) {
    problems.title = `Keep the title within ${LIMITS.title} characters.`;
  }
  if (summary.length > LIMITS.excerpt) {
    problems.excerpt = `Keep the summary within ${LIMITS.excerpt} characters.`;
  }
  if (category && !CATEGORIES.includes(category)) {
    problems.category = "Choose a category from the list.";
  }
  if (!publishing) return problems;

  if ((content?.trim().length || 0) < 50) {
    problems.content = "Write at least 50 characters before you publish.";
  }
  if (!category) problems.category = "Choose a category.";
  if (summary.length < 10) {
    problems.excerpt = "Write a summary of at least 10 characters.";
  }
  return problems;
}
