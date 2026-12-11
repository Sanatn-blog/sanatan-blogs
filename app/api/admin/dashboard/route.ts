import type { Model } from "mongoose";
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import Blog from "@/models/Blog";
import Comment from "@/models/Comment";
import Contact from "@/models/Contact";
import Subscription from "@/models/Subscription";
import { requireAdmin } from "@/middleware/auth";

// Force dynamic rendering and disable caching for fresh dashboard data
export const dynamic = "force-dynamic";
export const revalidate = 0;

const DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

// Days run from midnight to midnight in India, wherever the server is.
const timezone = "Asia/Kolkata";
const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: timezone });

/** The last 30 days as "2026-12-11", today last. */
function lastDays() {
  const now = Date.now();
  return Array.from({ length: DAYS }, (_, i) =>
    dayKey.format(now - (DAYS - 1 - i) * DAY_MS),
  );
}

type Counts = { _id: string; count: number }[];

/** How many were added on each of the days. */
async function perDay(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  model: Model<any>,
  days: string[],
  field = "createdAt",
  filter = {},
) {
  const found: Counts = await model.aggregate([
    {
      $match: {
        ...filter,
        [field]: { $gte: new Date(`${days[0]}T00:00:00+05:30`) },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: `$${field}`, timezone },
        },
        count: { $sum: 1 },
      },
    },
  ]);
  const counts = new Map(found.map(({ _id, count }) => [_id, count]));
  return days.map((day) => counts.get(day) ?? 0);
}

// GET - Everything on the admin overview
async function getDashboardDataHandler() {
  try {
    await connectDB();
    const days = lastDays();
    const subscribed = { status: "active" };

    const [
      members,
      articlesByStatus,
      comments,
      subscribers,
      newMembers,
      newArticles,
      newComments,
      newSubscribers,
      waitingMembers,
      newMessages,
      topArticles,
      recentArticles,
      recentMembers,
      recentMessages,
    ] = await Promise.all([
      User.countDocuments(),
      Blog.aggregate<{ _id: string; count: number; views: number }>([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
            views: { $sum: "$views" },
          },
        },
      ]),
      Comment.countDocuments(),
      Subscription.countDocuments(subscribed),

      perDay(User, days),
      perDay(Blog, days),
      perDay(Comment, days),
      perDay(Subscription, days, "subscribedAt", subscribed),

      User.countDocuments({ status: "pending" }),
      Contact.countDocuments({ status: "new" }),

      Blog.find({ status: "published", views: { $gt: 0 } })
        .sort({ views: -1 })
        .limit(5)
        .select("title views")
        .lean(),
      Blog.find()
        .populate("author", "name")
        .sort({ createdAt: -1 })
        .limit(8)
        .select("title status createdAt author")
        .lean(),
      User.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .select("name status createdAt")
        .lean(),
      Contact.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .select("name subject status createdAt")
        .lean(),
    ]);

    const articleStatuses = { published: 0, draft: 0, archived: 0, banned: 0 };
    let articles = 0;
    let views = 0;
    for (const group of articlesByStatus) {
      articles += group.count;
      views += group.views;
      if (group._id in articleStatuses) {
        articleStatuses[group._id as keyof typeof articleStatuses] =
          group.count;
      }
    }

    const recentActivity = [
      ...recentArticles.map((article) => ({
        id: String(article._id),
        type: "article" as const,
        user: article.author?.name || "Deleted member",
        title: article.title,
        timestamp: article.createdAt,
        status: article.status,
      })),
      ...recentMembers.map((member) => ({
        id: String(member._id),
        type: "member" as const,
        user: member.name,
        timestamp: member.createdAt,
        status: member.status,
      })),
      ...recentMessages.map((message) => ({
        id: String(message._id),
        type: "message" as const,
        user: message.name,
        title: message.subject,
        timestamp: message.createdAt,
        status: message.status,
      })),
    ]
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, 8);

    return NextResponse.json({
      totals: { members, articles, views, comments, subscribers },
      waiting: { members: waitingMembers, messages: newMessages },
      days,
      added: {
        members: newMembers,
        articles: newArticles,
        comments: newComments,
        subscribers: newSubscribers,
      },
      articleStatuses,
      topArticles: topArticles.map(({ _id, title, views }) => ({
        id: String(_id),
        title,
        views,
      })),
      recentActivity,
    });
  } catch (error) {
    console.error("Dashboard data error:", error);
    return NextResponse.json(
      { error: "Could not load the overview. Please try again." },
      { status: 500 },
    );
  }
}

export const GET = requireAdmin(getDashboardDataHandler);
