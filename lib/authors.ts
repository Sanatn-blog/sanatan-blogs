import { cache } from "react";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import { PUBLISHED } from "@/lib/blogLookup";
import { articlePath } from "@/lib/slug";
import { cachePublic } from "@/lib/publicCache";
import { SOCIAL_LINKS, socialUrl } from "@/lib/socialLinks";
import Blog from "@/models/Blog";
import User from "@/models/User";

export interface Author {
  id: string;
  name: string;
  bio: string | null;
  avatar: string | null;
  followers: number;
  links: { name: string; url: string }[];
}

export interface AuthorProfile extends Author {
  location: string | null;
  joined: string;
  expertise: string[];
  achievements: string[];
}

export interface AuthorListItem {
  id: string;
  name: string;
  bio: string | null;
  avatar: string | null;
  followers: number;
  articles: number;
  /** `path` is where it is read. */
  latest: { path: string; title: string };
}

/** What toAuthor needs; select these fields and nothing private. */
export const AUTHOR_FIELDS = "name bio avatar followers socialLinks";

export interface LeanAuthor {
  _id: unknown;
  name: string;
  bio?: string;
  avatar?: string | null;
  followers?: unknown[];
  socialLinks?: Record<string, unknown>;
}

/** Profile links are typed by hand: keep only ones that go where they say. */
function socialLinks(saved: Record<string, unknown> = {}) {
  return SOCIAL_LINKS.flatMap((link) => {
    const value = saved[link.field];
    const url = typeof value === "string" ? socialUrl(link, value) : null;
    return url ? [{ name: link.name, url }] : [];
  });
}

export const toAuthor = (user: LeanAuthor): Author => ({
  id: String(user._id),
  name: user.name,
  bio: user.bio?.trim() || null,
  avatar: user.avatar || null,
  followers: user.followers?.length || 0,
  links: socialLinks(user.socialLinks),
});

/**
 * Everyone with a published article, most recently published first, or null if
 * the database is unreachable. Any approved member can write, so this goes by
 * articles and not by role.
 */
export async function getAuthors(): Promise<AuthorListItem[] | null> {
  try {
    await connectDB();
    const authors = await Blog.aggregate<
      Omit<AuthorListItem, "latest"> & {
        latest: { id: string; slug?: string; title: string };
      }
    >([
      { $match: PUBLISHED },
      { $sort: { publishedAt: -1, createdAt: -1 } },
      {
        $group: {
          _id: "$author",
          articles: { $sum: 1 },
          latestId: { $first: "$_id" },
          latestSlug: { $first: "$slug" },
          latestTitle: { $first: "$title" },
          latestAt: { $first: "$publishedAt" },
        },
      },
      {
        $lookup: {
          from: User.collection.name,
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      { $match: { "user.status": "approved" } },
      { $sort: { latestAt: -1, _id: 1 } },
      {
        $project: {
          _id: 0,
          id: { $toString: "$_id" },
          name: "$user.name",
          bio: { $ifNull: ["$user.bio", null] },
          avatar: { $ifNull: ["$user.avatar", null] },
          followers: { $size: { $ifNull: ["$user.followers", []] } },
          articles: 1,
          latest: {
            id: { $toString: "$latestId" },
            slug: "$latestSlug",
            title: "$latestTitle",
          },
        },
      },
    ]);
    return authors.map(({ latest: { id, slug, title }, ...author }) => ({
      ...author,
      latest: { path: articlePath({ id, slug }), title },
    }));
  } catch (error) {
    console.error("Author list error:", error);
    return null;
  }
}

const joinedFormat = new Intl.DateTimeFormat("en-IN", {
  month: "long",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

const readAuthor = cachePublic(
  "author",
  async (id: string): Promise<AuthorProfile | null> => {
    await connectDB();

    const user = await User.findOne({ _id: id, status: "approved" })
      .select(`${AUTHOR_FIELDS} location expertise achievements createdAt`)
      .lean<
        | (LeanAuthor & {
            location?: string;
            expertise?: string[];
            achievements?: string[];
            createdAt: Date;
          })
        | null
      >();
    if (!user) return null;

    return {
      ...toAuthor(user),
      location: user.location?.trim() || null,
      joined: joinedFormat.format(user.createdAt),
      expertise: user.expertise || [],
      achievements: user.achievements || [],
    };
  },
);

/** Cached for the request too: the page and its metadata both need it. */
export const getAuthor = cache(
  async (id: string): Promise<AuthorProfile | null> =>
    mongoose.isValidObjectId(id) ? readAuthor(id) : null,
);
