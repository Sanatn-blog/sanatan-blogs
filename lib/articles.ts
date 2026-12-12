import { cache } from "react";
import connectDB from "@/lib/mongodb";
import {
  AUTHOR_FIELDS,
  toAuthor,
  type Author,
  type LeanAuthor,
} from "@/lib/authors";
import { PUBLISHED, publishedBlogFilter } from "@/lib/blogLookup";
import { readingTime } from "@/lib/articleRules";
import { articlePath } from "@/lib/slug";
import { dateFormat } from "@/lib/dates";
import { cachePublic } from "@/lib/publicCache";
import Blog from "@/models/Blog";

export interface Article {
  id: string;
  /** Where it is read. Link here rather than to the id. */
  path: string;
  title: string;
  excerpt: string | null;
  image: string | null;
  category: string;
  author: string;
  date: string;
  readingTime: number;
  views: number;
  comments: number;
  /** Ids of the users who liked it, so the browser can tell if you did. */
  likes: string[];
}

export interface ArticleDetail extends Article {
  content: string;
  /** For search engines; `excerpt` is null when it only repeats the title. */
  description: string;
  lang: "hi" | "en";
  tags: string[];
  publishedAt: string;
  updatedAt: string;
  slug: string | null;
  seo: {
    metaTitle?: string;
    metaDescription?: string;
    metaKeywords?: string[];
  };
  /** Null if the account was deleted. */
  writer: Author | null;
}

export interface HomeData {
  articles: Article[];
  topics: string[];
}

export interface ArticleQuery {
  search?: string;
  category?: string;
  /** User id. */
  author?: string;
  sort?: "newest" | "popular";
  page: number;
}

export interface ArticlePage {
  articles: Article[];
  total: number;
  totalPages: number;
}

interface LeanBlog {
  _id: unknown;
  slug?: string;
  title: string;
  excerpt?: string;
  featuredImage?: string | null;
  category: string;
  author?: { name?: string } | null;
  publishedAt?: Date;
  createdAt: Date;
  readingTime?: number;
  views?: number;
  likes?: unknown[];
  comments?: unknown[];
}

const PAGE_SIZE = 12;
const CARD_FIELDS =
  "slug title excerpt featuredImage author category publishedAt createdAt readingTime views likes comments";

const lettersOnly = (text: string) =>
  text.toLowerCase().replace(/[^\p{L}\p{N}\p{M}]/gu, "");

/** Many posts repeat the title as the excerpt; showing both reads as a bug. */
function usefulExcerpt(title: string, excerpt?: string): string | null {
  if (!excerpt || lettersOnly(excerpt) === lettersOnly(title)) return null;
  return excerpt;
}

const toArticle = (blog: LeanBlog): Article => ({
  id: String(blog._id),
  path: articlePath({ id: String(blog._id), slug: blog.slug }),
  title: blog.title,
  excerpt: usefulExcerpt(blog.title, blog.excerpt),
  image: blog.featuredImage || null,
  category: blog.category,
  author: blog.author?.name || "Sanatan Blogs",
  date: dateFormat.format(blog.publishedAt || blog.createdAt),
  readingTime: Math.max(1, blog.readingTime || 0),
  views: blog.views || 0,
  comments: blog.comments?.length || 0,
  likes: (blog.likes || []).map(String),
});

/**
 * Newest published posts and most used tags for the homepage. A database
 * failure returns null so the rest of the page still renders.
 */
export async function getHomeData(): Promise<HomeData | null> {
  try {
    await connectDB();

    const [blogs, tags] = await Promise.all([
      Blog.find(PUBLISHED)
        .populate("author", "name")
        .select(CARD_FIELDS)
        .sort({ publishedAt: -1, createdAt: -1 })
        .limit(9)
        .lean<LeanBlog[]>()
        .exec(),
      Blog.aggregate<{ _id: string }>([
        { $match: PUBLISHED },
        { $unwind: "$tags" },
        { $group: { _id: "$tags", count: { $sum: 1 } } },
        { $sort: { count: -1, _id: 1 } },
        { $limit: 6 },
      ]),
    ]);

    return {
      articles: blogs.map(toArticle),
      topics: tags.map((tag) => tag._id),
    };
  } catch (error) {
    console.error("Homepage data error:", error);
    return null;
  }
}

async function readArticlePage({
  search,
  category,
  author,
  sort,
  page,
}: ArticleQuery): Promise<ArticlePage> {
  const filter = {
    ...PUBLISHED,
    ...(category && { category }),
    ...(author && { author }),
    ...(search && { $text: { $search: search } }),
  };

  await connectDB();

  const [blogs, total] = await Promise.all([
    Blog.find(filter)
      .populate("author", "name")
      .select(CARD_FIELDS)
      .sort(
        sort === "popular"
          ? { views: -1, publishedAt: -1 }
          : { publishedAt: -1, createdAt: -1 },
      )
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean<LeanBlog[]>()
      .exec(),
    Blog.countDocuments(filter),
  ]);

  return {
    articles: blogs.map(toArticle),
    total,
    totalPages: Math.ceil(total / PAGE_SIZE),
  };
}

const cachedArticlePage = cachePublic("article-page", readArticlePage);

/** One page of the public listing, or null if the database is unreachable. */
export async function getArticlePage(
  query: ArticleQuery,
): Promise<ArticlePage | null> {
  try {
    // Searches are free text, so few of them would ever be asked for twice.
    return await (query.search ? readArticlePage : cachedArticlePage)(query);
  } catch (error) {
    console.error("Article list error:", error);
    return null;
  }
}

/** Route params arrive percent-encoded, which Hindi slugs need undone. */
export function safeDecode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

interface LeanDetail extends Omit<LeanBlog, "author"> {
  content: string;
  tags?: string[];
  updatedAt: Date;
  seo?: ArticleDetail["seo"];
  author?: LeanAuthor | null;
}

/**
 * A published article by id or slug, or null if there is none. Cached for the
 * request: the page and its metadata both need it.
 */
export const getArticle = cache(async (
  idOrSlug: string,
): Promise<ArticleDetail | null> => {
  await connectDB();

  const find = (filter: object) =>
    Blog.findOne(filter)
      .populate("author", AUTHOR_FIELDS)
      .select(`${CARD_FIELDS} content tags updatedAt seo`)
      .lean<LeanDetail | null>();
  const wanted = safeDecode(idOrSlug);
  // A slug from an earlier title. The page then moves to the current one.
  const blog =
    (await find(publishedBlogFilter(wanted))) ||
    (await find({ ...PUBLISHED, oldSlugs: wanted }));
  if (!blog) return null;

  const { author, content } = blog;
  const letters = content.match(/\p{L}/gu)?.length || 1;
  const hindi = content.match(/\p{Script=Devanagari}/gu)?.length || 0;

  return {
    ...toArticle(blog),
    content,
    description: blog.excerpt || blog.title,
    lang: hindi / letters > 0.5 ? "hi" : "en",
    tags: blog.tags || [],
    publishedAt: (blog.publishedAt || blog.createdAt).toISOString(),
    updatedAt: blog.updatedAt.toISOString(),
    slug: blog.slug || null,
    seo: blog.seo || {},
    // The stored value is out of date for some articles edited in the past.
    readingTime: readingTime(content),
    writer: author ? toAuthor(author) : null,
  };
});

/** Newest in the same category first, then the newest of everything else. */
export async function getMoreArticles(
  excludeId: string,
  category: string,
  limit = 3,
): Promise<Article[]> {
  const find = (filter: object, count: number) =>
    Blog.find({ ...PUBLISHED, _id: { $ne: excludeId }, ...filter })
      .populate("author", "name")
      .select(CARD_FIELDS)
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(count)
      .lean<LeanBlog[]>()
      .exec();

  try {
    await connectDB();
    const same = await find({ category }, limit);
    const rest =
      same.length < limit
        ? await find({ category: { $ne: category } }, limit - same.length)
        : [];
    return [...same, ...rest].map(toArticle);
  } catch (error) {
    console.error("More articles error:", error);
    return [];
  }
}

/** The given articles, in the given order, without any that are not public. */
export async function getArticlesById(ids: unknown[]): Promise<Article[]> {
  await connectDB();
  const blogs = await Blog.find({ ...PUBLISHED, _id: { $in: ids } })
    .populate("author", "name")
    .select(CARD_FIELDS)
    .lean<LeanBlog[]>();

  const byId = new Map(blogs.map((blog) => [String(blog._id), blog]));
  return ids.flatMap((id) => {
    const blog = byId.get(String(id));
    return blog ? [toArticle(blog)] : [];
  });
}

const cachedCategories = cachePublic("categories", async () => {
  await connectDB();
  const categories: string[] = await Blog.distinct("category", PUBLISHED);
  return categories.sort();
});

/** Only categories that have something published, so no filter is a dead end. */
export async function getCategories(): Promise<string[]> {
  try {
    return await cachedCategories();
  } catch (error) {
    console.error("Category list error:", error);
    return [];
  }
}
