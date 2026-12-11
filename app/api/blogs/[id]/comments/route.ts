import { NextResponse } from "next/server";
import { Types } from "mongoose";
import connectDB from "@/lib/mongodb";
import Comment from "@/models/Comment";
import Blog from "@/models/Blog";
import { publishedBlogFilter } from "@/lib/blogLookup";
import { requireAuth, AuthenticatedRequest } from "@/middleware/auth";
import { refreshPublicPages } from "@/lib/publicCache";

// Force dynamic rendering and disable caching for fresh comments
export const dynamic = "force-dynamic";
export const revalidate = 0;

// GET - Get comments for a blog
async function getCommentsHandler(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();

    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    // First check if the blog exists and is published. Only the _id is used
    // from here, so skip the rest of the document rather than pulling the full
    // article content over the wire on every comments fetch.
    const blog = await Blog.findOne(publishedBlogFilter(id))
      .select("_id")
      .lean<{ _id: Types.ObjectId } | null>();

    if (!blog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    const commentFilter = {
      blog: blog._id,
      isApproved: true,
      parentComment: null, // Only top-level comments
    };

    // The page of comments and its total are independent - one round trip
    // instead of two.
    const [comments, total] = await Promise.all([
      Comment.find(commentFilter)
        .populate("author", "name avatar")
        .populate({
          path: "replies",
          match: { isApproved: true }, // Only show approved replies
          populate: {
            path: "author",
            select: "name avatar",
          },
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Comment.countDocuments(commentFilter),
    ]);

    // Filter out comments with missing or invalid author
    const validComments = comments.filter(
      (comment) => comment.author && comment.author._id,
    );

    return NextResponse.json({
      comments: validComments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching comments:", error);

    return NextResponse.json(
      { error: "Failed to fetch comments" },
      { status: 500 },
    );
  }
}

// POST - Create a new comment
async function createCommentHandler(
  request: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();

    const { id } = await params;
    const { content, parentCommentId } = await request.json();

    // Validate required fields
    if (!content || content.trim().length === 0) {
      return NextResponse.json(
        { error: "Comment content is required" },
        { status: 400 },
      );
    }

    if (content.length > 1000) {
      return NextResponse.json(
        { error: "Comment cannot exceed 1000 characters" },
        { status: 400 },
      );
    }

    // Check if the blog exists and is published
    const blog = await Blog.findOne(publishedBlogFilter(id))
      .select("_id")
      .lean<{ _id: Types.ObjectId } | null>();

    if (!blog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    // If this is a reply, check if parent comment exists
    if (parentCommentId) {
      const parentComment = await Comment.findOne({
        _id: parentCommentId,
        blog: blog._id,
        isApproved: true,
      });

      if (!parentComment) {
        return NextResponse.json(
          { error: "Parent comment not found" },
          { status: 404 },
        );
      }
    }

    // Create new comment
    if (!request.user) {
      return NextResponse.json(
        { error: "User not authenticated" },
        { status: 401 },
      );
    }

    const comment = new Comment({
      content: content.trim(),
      author: request.user._id,
      blog: blog._id,
      parentComment: parentCommentId || null,
    });

    await comment.save();

    // Add comment to blog's comments array (only for top-level comments)
    if (!parentCommentId) {
      await Blog.findByIdAndUpdate(blog._id, {
        $push: { comments: comment._id },
      });
      refreshPublicPages();
    }

    // If this is a reply, add it to parent comment's replies
    if (parentCommentId) {
      await Comment.findByIdAndUpdate(parentCommentId, {
        $push: { replies: comment._id },
      });

      // Create notification for parent comment author
      const { createReplyNotification } = await import("@/lib/notifications");
      createReplyNotification(
        parentCommentId,
        request.user._id,
        content.trim(),
      ).catch((err) =>
        console.error("Failed to create reply notification:", err),
      );
    } else {
      // Create notification for blog author (top-level comment)
      const { createCommentNotification } = await import("@/lib/notifications");
      createCommentNotification(
        blog._id.toString(),
        request.user._id,
        content.trim(),
      ).catch((err) =>
        console.error("Failed to create comment notification:", err),
      );
    }

    // Populate author info for response
    await comment.populate("author", "name avatar");

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    console.error("Error creating comment:", error);

    return NextResponse.json(
      { error: "Failed to create comment" },
      { status: 500 },
    );
  }
}

// Export handlers with appropriate middleware
export const GET = getCommentsHandler;
export const POST = requireAuth(createCommentHandler);
