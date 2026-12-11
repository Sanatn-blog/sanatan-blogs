import { LIMITS } from "@/lib/articleRules";

/** What the writer can change. */
export interface ArticleForm {
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  featuredImage: string;
  seo: { title: string; description: string; keywords: string };
}

export interface SavedArticle {
  id?: string;
  status: string;
  form: ArticleForm;
}

export const emptyArticle: SavedArticle = {
  status: "draft",
  form: {
    title: "",
    excerpt: "",
    content: "",
    category: "",
    tags: [],
    featuredImage: "",
    seo: { title: "", description: "", keywords: "" },
  },
};

/** An article as GET /api/blogs/[id] gives it. */
export interface LoadedArticle {
  _id: string;
  author?: { _id?: string };
  status: string;
  title?: string;
  excerpt?: string;
  content?: string;
  category?: string | null;
  tags?: string[];
  featuredImage?: string | null;
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    metaKeywords?: string[];
  };
}

export function toSavedArticle(article: LoadedArticle): SavedArticle {
  const { title = "", excerpt = "", seo = {} } = article;
  // Without text of their own these hold a copy of the title and the summary.
  // Shown as empty, they keep following those.
  const own = (text = "", source: string, limit: number) =>
    text.trim() === source.slice(0, limit).trim() ? "" : text;
  return {
    id: article._id,
    status: article.status,
    form: {
      title,
      excerpt,
      content: article.content || "",
      category: article.category || "",
      tags: article.tags || [],
      featuredImage: article.featuredImage || "",
      seo: {
        title: own(seo.metaTitle, title, LIMITS.seoTitle),
        description: own(seo.metaDescription, excerpt, LIMITS.seoDescription),
        keywords: (seo.metaKeywords || []).join(", "),
      },
    },
  };
}

/** Compares by content; both always list their fields in the same order. */
export const sameArticle = (a: ArticleForm, b: ArticleForm) =>
  JSON.stringify(a) === JSON.stringify(b);
