import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { getArticlesById } from "@/lib/articles";
import User from "@/models/User";
import { requireAuth, AuthenticatedRequest } from "@/middleware/auth";

// Force dynamic rendering and disable caching for fresh bookmarks
export const dynamic = "force-dynamic";
export const revalidate = 0;

// GET - Get current user's bookmarked blogs
async function getBookmarksHandler(request: AuthenticatedRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1") || 1);
    const limit = Math.min(
      50,
      Math.max(1, parseInt(searchParams.get("limit") || "12") || 12),
    );

    if (!request.user?._id) {
      return NextResponse.json(
        { error: "User not authenticated" },
        { status: 401 },
      );
    }

    // First check if user exists
    const user = await User.findById(request.user._id).select("bookmarks");
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // New ones are added at the end, so this puts the latest saved first.
    const articles = await getArticlesById([...(user.bookmarks || [])].reverse());

    return NextResponse.json({
      articles: articles.slice((page - 1) * limit, page * limit),
      total: articles.length,
      totalPages: Math.ceil(articles.length / limit),
    });
  } catch (error) {
    console.error("Get bookmarks error:", error);
    return NextResponse.json(
      { error: "Failed to get bookmarks" },
      { status: 500 },
    );
  }
}

export const GET = requireAuth(getBookmarksHandler);
