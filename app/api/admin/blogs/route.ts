import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { contains } from "@/lib/search";
import Blog from "@/models/Blog";
import "@/models/User";
import { requireAdmin, AuthenticatedRequest } from "@/middleware/auth";

export const dynamic = "force-dynamic";

const STATUSES = ["published", "draft", "archived", "banned"];
const LIMIT = 20;

// Ends on _id, so that equal articles keep their place from page to page.
const sorts: Record<string, Record<string, 1 | -1>> = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  views: { views: -1, _id: -1 },
  changed: { updatedAt: -1, _id: -1 },
  title: { title: 1, _id: 1 },
};

// GET - Articles of every author, in every status
async function getArticlesHandler(request: AuthenticatedRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const status = searchParams.get("status") ?? "";
    const category = searchParams.get("category");
    const search = searchParams.get("search")?.trim();

    const sort = sorts[searchParams.get("sort") ?? ""] ?? sorts.newest;

    const filter: Record<string, unknown> = {};
    if (category) filter.category = category;
    if (search) {
      filter.$or = [{ title: contains(search) }, { tags: contains(search) }];
    }
    const query = STATUSES.includes(status) ? { ...filter, status } : filter;

    const [articles, total, byStatus] = await Promise.all([
      Blog.aggregate([
        { $match: query },
        { $sort: sort },
        { $skip: (page - 1) * LIMIT },
        { $limit: LIMIT },
        {
          $project: {
            title: 1,
            featuredImage: 1,
            category: 1,
            status: 1,
            author: 1,
            publishedAt: 1,
            createdAt: 1,
            views: { $ifNull: ["$views", 0] },
            likes: { $size: { $ifNull: ["$likes", []] } },
            comments: { $size: { $ifNull: ["$comments", []] } },
          },
        },
      ]).collation({ locale: "en" }),
      Blog.countDocuments(query),
      // For the status tabs, so of every article the other filters match.
      Blog.aggregate<{ _id: string; count: number }>([
        { $match: filter },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
    ]);
    await Blog.populate(articles, {
      path: "author",
      select: "name",
      options: { lean: true },
    });

    return NextResponse.json({
      articles,
      total,
      totalPages: Math.ceil(total / LIMIT),
      counts: Object.fromEntries(byStatus.map((s) => [s._id, s.count])),
    });
  } catch (error) {
    console.error("Admin articles error:", error);
    return NextResponse.json(
      { error: "Could not load the articles" },
      { status: 500 },
    );
  }
}

export const GET = requireAdmin(getArticlesHandler);
