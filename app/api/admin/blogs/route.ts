import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { contains } from "@/lib/search";
import Blog from "@/models/Blog";
import "@/models/User";
import { requireAdmin, AuthenticatedRequest } from "@/middleware/auth";

export const dynamic = "force-dynamic";

const STATUSES = ["published", "draft", "archived", "banned"];
const LIMIT = 20;

// GET - Articles of every author, in every status
async function getArticlesHandler(request: AuthenticatedRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const status = searchParams.get("status") ?? "";
    const category = searchParams.get("category");
    const search = searchParams.get("search")?.trim();

    const query: Record<string, unknown> = {};
    if (STATUSES.includes(status)) query.status = status;
    if (category) query.category = category;
    if (search) {
      query.$or = [{ title: contains(search) }, { tags: contains(search) }];
    }

    const [articles, total, byStatus] = await Promise.all([
      Blog.aggregate([
        { $match: query },
        { $sort: { createdAt: -1 } },
        { $skip: (page - 1) * LIMIT },
        { $limit: LIMIT },
        {
          $project: {
            title: 1,
            slug: 1,
            excerpt: 1,
            featuredImage: 1,
            category: 1,
            status: 1,
            author: 1,
            publishedAt: 1,
            createdAt: 1,
            updatedAt: 1,
            views: { $ifNull: ["$views", 0] },
            likes: { $size: { $ifNull: ["$likes", []] } },
            comments: { $size: { $ifNull: ["$comments", []] } },
          },
        },
      ]),
      Blog.countDocuments(query),
      Blog.aggregate<{ _id: string; count: number }>([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
    ]);
    await Blog.populate(articles, {
      path: "author",
      select: "name email avatar",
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
