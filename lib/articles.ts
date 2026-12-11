import connectDB from "@/lib/mongodb";
import { publishedBlogFilter } from "@/lib/blogLookup";
import Blog from "@/models/Blog";
import "@/models/User"; // registers the schema populate("author") needs

export interface Article {
  id: string;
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

export interface ArticleAuthor {
  id: string;
  name: string;
  bio: string | null;
  avatar: string | null;
  followers: number;
  links: { name: string; url: string }[];
}

export interface ArticleDetail extends Article {
  content: string;
  /** For search engines; `excerpt` is null when it only repeats the title. */
  description: string;
  lang: "hi" | "en";
  tags: string[];
  publishedAt: string;
  updatedAt: string;
  /** Null if the account was deleted. */
  writer: ArticleAuthor | null;
}

export interface HomeData {
  articles: Article[];
  topics: string[];
}

export interface ArticleQuery {
  search: string;
  category: string;
  sort: "newest" | "popular";
  page: number;
}

export interface ArticlePage {
  articles: Article[];
  total: number;
  totalPages: number;
}

interface LeanBlog {
  _id: unknown;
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

const PUBLISHED = { status: "published", isPublished: true };
const PAGE_SIZE = 12;
const CARD_FIELDS =
  "title excerpt featuredImage author category publishedAt createdAt readingTime views likes comments";

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

const lettersOnly = (text: string) =>
  text.toLowerCase().replace(/[^\p{L}\p{N}\p{M}]/gu, "");

/** Many posts repeat the title as the excerpt; showing both reads as a bug. */
function usefulExcerpt(title: string, excerpt?: string): string | null {
  if (!excerpt || lettersOnly(excerpt) === lettersOnly(title)) return null;
  return excerpt;
}

const toArticle = (blog: LeanBlog): Article => ({
  id: String(blog._id),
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

/** One page of the public listing, or null if the database is unreachable. */
export async function getArticlePage({
  search,
  category,
  sort,
  page,
}: ArticleQuery): Promise<ArticlePage | null> {
  const filter = {
    ...PUBLISHED,
    ...(category && { category }),
    ...(search && { $text: { $search: search } }),
  };

  try {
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
  } catch (error) {
    console.error("Article list error:", error);
    return null;
  }
}

const SOCIAL_LINKS: [field: string, name: string, host: RegExp | null][] = [
  ["website", "Website", null],
  ["youtube", "YouTube", /(^|\.)(youtube\.com|youtu\.be)$/],
  ["instagram", "Instagram", /(^|\.)instagram\.com$/],
  ["facebook", "Facebook", /(^|\.)(facebook\.com|fb\.com)$/],
  ["twitter", "X", /(^|\.)(twitter\.com|x\.com)$/],
  ["telegram", "Telegram", /(^|\.)(t\.me|telegram\.me)$/],
  ["linkedin", "LinkedIn", /(^|\.)linkedin\.com$/],
  ["github", "GitHub", /(^|\.)github\.com$/],
];

/** Profile links are typed by hand: keep only ones that go where they say. */
function socialLinks(saved: Record<string, unknown> = {}) {
  return SOCIAL_LINKS.flatMap(([field, name, host]) => {
    const value = saved[field];
    if (typeof value !== "string" || !URL.canParse(value)) return [];
    const { protocol, hostname, href } = new URL(value);
    if (!/^https?:$/.test(protocol)) return [];
    return !host || host.test(hostname) ? [{ name, url: href }] : [];
  });
}

const WORDS_PER_MINUTE = 200;

export const readingTime = (content: string) =>
  Math.ceil(content.trim().split(/\s+/).length / WORDS_PER_MINUTE);

/** Route params arrive percent-encoded, which Hindi slugs need undone. */
function safeDecode(value: string) {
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
  author?: {
    _id: unknown;
    name: string;
    bio?: string;
    avatar?: string | null;
    followers?: unknown[];
    socialLinks?: Record<string, unknown>;
  } | null;
}

/** A published article by id or slug, or null if there is none. */
export async function getArticle(
  idOrSlug: string,
): Promise<ArticleDetail | null> {
  await connectDB();

  const blog = await Blog.findOne(publishedBlogFilter(safeDecode(idOrSlug)))
    .populate("author", "name bio avatar followers socialLinks")
    .select(`${CARD_FIELDS} content tags updatedAt`)
    .lean<LeanDetail | null>();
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
    // The stored value is out of date for some articles edited in the past.
    readingTime: readingTime(content),
    writer: author
      ? {
          id: String(author._id),
          name: author.name,
          bio: author.bio || null,
          avatar: author.avatar || null,
          followers: author.followers?.length || 0,
          links: socialLinks(author.socialLinks),
        }
      : null,
  };
}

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

/** Only categories that have something published, so no filter is a dead end. */
export async function getCategories(): Promise<string[]> {
  try {
    await connectDB();
    const categories: string[] = await Blog.distinct("category", PUBLISHED);
    return categories.sort();
  } catch (error) {
    console.error("Category list error:", error);
    return [];
  }
}
