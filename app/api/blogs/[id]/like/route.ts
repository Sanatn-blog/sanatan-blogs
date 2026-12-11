import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Blog from "@/models/Blog";
import { blogIdOrSlugBranches } from "@/lib/blogLookup";
import { verifyToken } from "@/lib/jwt";
import { refreshPublicPages } from "@/lib/publicCache";

// Force dynamic rendering and disable caching for fresh like data
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();

    const { id: blogId } = await params;
    if (!blogId) {
      return NextResponse.json(
        { error: "Blog ID is required" },
        { status: 400 },
      );
    }

    // Get authorization header
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 },
      );
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded || !decoded.userId) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const userId = decoded.userId;

    // Find the blog (the URL segment may be an id or a slug)
    const blog = await Blog.findOne({ $or: blogIdOrSlugBranches(blogId) });
    if (!blog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    // Check if blog is published
    if (!blog.isPublished || blog.status !== "published") {
      return NextResponse.json(
        { error: "Cannot like unpublished blog" },
        { status: 403 },
      );
    }

    // Check if user has already liked the blog
    const isLiked = blog.likes.includes(userId);

    if (isLiked) {
      // Unlike the blog
      await Blog.findByIdAndUpdate(blog._id, {
        $pull: { likes: userId },
      });
      refreshPublicPages();

      return NextResponse.json({
        message: "Blog unliked successfully",
        liked: false,
        likesCount: blog.likes.length - 1,
      });
    } else {
      // Like the blog
      await Blog.findByIdAndUpdate(blog._id, {
        $addToSet: { likes: userId },
      });
      refreshPublicPages();

      // Create notification for blog author (async, don't wait)
      const { createLikeNotification } = await import("@/lib/notifications");
      createLikeNotification(blog._id.toString(), userId).catch((err) =>
        console.error("Failed to create like notification:", err),
      );

      return NextResponse.json({
        message: "Blog liked successfully",
        liked: true,
        likesCount: blog.likes.length + 1,
      });
    }
  } catch (error) {
    console.error("Error handling blog like:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();

    const { id: blogId } = await params;
    if (!blogId) {
      return NextResponse.json(
        { error: "Blog ID is required" },
        { status: 400 },
      );
    }

    // Get authorization header (optional for getting like status)
    const authHeader = request.headers.get("authorization");
    let userId = null;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      const decoded = verifyToken(token);
      if (decoded && decoded.userId) {
        userId = decoded.userId;
      }
    }

    // Find the blog (the URL segment may be an id or a slug)
    const blog = await Blog.findOne({ $or: blogIdOrSlugBranches(blogId) });
    if (!blog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    const isLiked = userId ? blog.likes.includes(userId) : false;
    const likesCount = blog.likes.length;

    return NextResponse.json({
      liked: isLiked,
      likesCount,
      totalLikes: likesCount,
    });
  } catch (error) {
    console.error("Error getting blog like status:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
