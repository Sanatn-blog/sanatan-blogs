import { isValidObjectId } from "mongoose";
import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Blog from "@/models/Blog";
import "@/models/User";
import { requireAdmin, AuthenticatedRequest } from "@/middleware/auth";

export const dynamic = "force-dynamic";

// GET - One article with its text, in any status
async function getArticleHandler(
  _request: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    await connectDB();
    const article = isValidObjectId(id)
      ? await Blog.findById(id)
          .select(
            "title slug excerpt content featuredImage category tags status author views likes comments publishedAt createdAt updatedAt",
          )
          .populate("author", "name")
          .lean<{ views?: number; likes?: unknown[]; comments?: unknown[] }>()
      : null;
    if (!article) {
      return NextResponse.json(
        { error: "This article does not exist. It may have been deleted." },
        { status: 404 },
      );
    }
    return NextResponse.json({
      article: {
        ...article,
        views: article.views ?? 0,
        likes: article.likes?.length ?? 0,
        comments: article.comments?.length ?? 0,
      },
    });
  } catch (error) {
    console.error("Admin article error:", error);
    return NextResponse.json(
      { error: "Could not load the article" },
      { status: 500 },
    );
  }
}

export const GET = requireAdmin(getArticleHandler);
