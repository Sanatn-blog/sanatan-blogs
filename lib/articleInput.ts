import { LIMITS, cleanTag, isTag } from "@/lib/articleRules";

const text = (value: unknown) => (typeof value === "string" ? value : "");

const keywords = (value: unknown) =>
  (Array.isArray(value) ? value.map(text) : text(value).split(","))
    .map((word) => word.trim().toLowerCase())
    .filter(Boolean);

/** The article fields of a request that are present, cleaned up for saving. */
export function readArticleInput(body: Record<string, unknown>) {
  const given = (field: string) => body[field] !== undefined;
  return {
    ...(given("title") && { title: text(body.title).trim() }),
    ...(given("excerpt") && { excerpt: text(body.excerpt).trim() }),
    ...(given("content") && { content: text(body.content).trim() }),
    // A draft can be without one. The model refuses an empty string.
    ...(given("category") && { category: text(body.category) || null }),
    ...(given("featuredImage") && {
      featuredImage: text(body.featuredImage) || null,
    }),
    ...(Array.isArray(body.tags) && {
      tags: [...new Set(body.tags.map((tag) => cleanTag(text(tag))))]
        .filter((tag) => tag && isTag(tag))
        .slice(0, LIMITS.tags),
    }),
  };
}

/**
 * An empty description falls back to the summary. An empty title stays empty:
 * the page then uses the whole article title, which a copy cut to fit would
 * break off mid-word.
 */
export function readSeoInput(
  seo: unknown,
  article: { title?: string | null; excerpt?: string | null },
) {
  const given = (seo || {}) as Record<string, unknown>;
  return {
    metaTitle: text(given.title).trim().slice(0, LIMITS.seoTitle),
    metaDescription: (
      text(given.description).trim() ||
      article.excerpt ||
      ""
    ).slice(0, LIMITS.seoDescription),
    metaKeywords: keywords(given.keywords),
  };
}
