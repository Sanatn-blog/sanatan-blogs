import { cache } from "react";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import { PUBLISHED } from "@/lib/blogLookup";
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
  latest: { id: string; title: string };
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
    return await Blog.aggregate<AuthorListItem>([
      { $match: PUBLISHED },
      { $sort: { publishedAt: -1, createdAt: -1 } },
      {
        $group: {
          _id: "$author",
          articles: { $sum: 1 },
          latestId: { $first: "$_id" },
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
          latest: { id: { $toString: "$latestId" }, title: "$latestTitle" },
        },
      },
    ]);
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

/** Cached for the request: the page and its metadata both need it. */
export const getAuthor = cache(
  async (id: string): Promise<AuthorProfile | null> => {
    if (!mongoose.isValidObjectId(id)) return null;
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
