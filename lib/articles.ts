import connectDB from "@/lib/mongodb";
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
