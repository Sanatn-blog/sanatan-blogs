import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { requireAuth, AuthenticatedRequest } from "@/middleware/auth";
import Blog from "@/models/Blog";
import User from "@/models/User";
import Comment from "@/models/Comment";
import { readArticleInput, readSeoInput } from "@/lib/articleInput";
import { articleProblems, readingTime } from "@/lib/articleRules";
import { uniqueSlug } from "@/lib/uniqueSlug";
import { refreshPublicPages } from "@/lib/publicCache";

// Force dynamic rendering and disable caching for fresh blog data
export const dynamic = "force-dynamic";
export const revalidate = 0;

interface LeanBlog {
  _id: string;
  category: string;
  publishedAt: Date;
  views: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featuredImage?: string;
  author: {
    _id?: string;
    name?: string;
    avatar?: string;
    bio?: string;
    socialLinks?: unknown;
    followers?: number;
    following?: number;
  };
  status: string;
  isPublished: boolean;
  seo?: unknown;
  readingTime: number;
  likes: string[];
  createdAt: Date;
  updatedAt: Date;
}

// GET - Get single blog by ID (public endpoint or authenticated author)
async function getBlogHandler(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();

    const { id } = await params;

    // Check if user is authenticated
    const authHeader = request.headers.get("authorization");
    let isAuthenticated = false;
    let userId = null;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      try {
        const token = authHeader.substring(7);
        const { verifyToken } = await import("@/lib/jwt");
        const decoded = verifyToken(token);
        if (decoded && decoded.userId) {
          isAuthenticated = true;
          userId = decoded.userId;
        }
      } catch (error) {
        console.log("Token verification failed:", error);
      }
    }

    // Build query based on authentication status
    let query: Record<string, unknown>;

    // Check if ID is a valid MongoDB ObjectId
    const mongoose = await import("mongoose");
    const isValidObjectId = mongoose.Types.ObjectId.isValid(id);

    if (isAuthenticated) {
      // For authenticated users, allow access to their own blogs regardless of status
      // or published blogs from other authors
      if (isValidObjectId) {
        query = {
          $or: [
            { _id: id, author: userId }, // User's own blog (any status)
            { slug: id, author: userId }, // User's own blog by slug (any status)
            { _id: id, status: "published", isPublished: true }, // Published blogs from others by ID
            { slug: id, status: "published", isPublished: true }, // Published blogs from others by slug
          ],
        };
      } else {
        // If not a valid ObjectId, only search by slug
        query = {
          $or: [
            { slug: id, author: userId }, // User's own blog by slug (any status)
            { slug: id, status: "published", isPublished: true }, // Published blogs from others by slug
          ],
        };
      }
    } else {
      // For public access, only show published blogs
      if (isValidObjectId) {
        query = {
          $or: [
            { _id: id, status: "published", isPublished: true },
            { slug: id, status: "published", isPublished: true },
          ],
        };
      } else {
        // If not a valid ObjectId, only search by slug
        query = {
          slug: id,
          status: "published",
          isPublished: true,
        };
      }
    }

    // Admins edit articles of others, drafts included.
    if (isAuthenticated && isValidObjectId) {
      const admin = await User.exists({
        _id: userId,
        status: "approved",
        role: { $in: ["admin", "super_admin"] },
      });
      if (admin) query = { _id: id };
    }

    // Find blog by ID or slug
    const blog = await Blog.findOne(query)
      .populate("author", "name avatar bio socialLinks")
      .populate("likes", "_id")
      .select(
        "title excerpt content featuredImage author category tags status isPublished publishedAt views likes readingTime seo createdAt updatedAt",
      )
      .lean<LeanBlog>();

    // Get author with follower/following counts
    if (blog?.author) {
      const author = await User.findById(blog.author._id)
        .select("name avatar bio socialLinks followers following")
        .lean();

      if (author) {
        const authorWithArrays = author as {
          followers?: unknown[];
          following?: unknown[];
        };
        blog.author = {
          ...blog.author,
          followers: Array.isArray(authorWithArrays.followers)
            ? authorWithArrays.followers.length
            : 0,
          following: Array.isArray(authorWithArrays.following)
            ? authorWithArrays.following.length
            : 0,
        };
      }
    }

    if (!blog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    // Get comments count for this blog (only top-level comments)
    const commentsCount = await Comment.countDocuments({
      blog: blog._id,
      isApproved: true,
      parentComment: null,
    });
    const { _id, category } = blog;

    // Views are counted by POST /api/blogs/[id]/view, not here: the editor also
    // reads this endpoint.
    if (blog.status === "published" && blog.isPublished) {
      // Get related blogs (same category, excluding current blog)
      const relatedBlogs = await Blog.find({
        category,
        _id: { $ne: _id },
        status: "published",
        isPublished: true,
      })
        .populate("author", "name avatar")
        .select("title excerpt slug featuredImage category readingTime")
        .limit(3)
        .sort({ publishedAt: -1 })
        .lean();

      // Get next and previous blogs
      const nextBlog = await Blog.findOne({
        publishedAt: { $gt: blog.publishedAt },
        status: "published",
        isPublished: true,
      })
        .select("title slug")
        .sort({ publishedAt: 1 })
        .lean();

      const previousBlog = await Blog.findOne({
        publishedAt: { $lt: blog.publishedAt },
        status: "published",
        isPublished: true,
      })
        .select("title slug")
        .sort({ publishedAt: -1 })
        .lean();

      return NextResponse.json(
        {
          blog: {
            ...blog,
            commentsCount: commentsCount, // Include comments count
            likesCount: blog.likes?.length || 0, // Include likes count
          },
          relatedBlogs,
          navigation: {
            next: nextBlog,
            previous: previousBlog,
          },
        },
        {
          headers: {
            "Cache-Control":
              "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
            Pragma: "no-cache",
            Expires: "0",
          },
        },
      );
    } else {
      // For drafts or non-published blogs, return just the blog data with comments count
      return NextResponse.json(
        {
          ...blog,
          commentsCount: commentsCount,
          likesCount: blog.likes?.length || 0,
        },
        {
          headers: {
            "Cache-Control":
              "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
            Pragma: "no-cache",
            Expires: "0",
          },
        },
      );
    }
  } catch (error) {
    console.error("Get blog error:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch blog",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

// PUT - Update blog (authenticated author/admin only)
async function updateBlogHandler(
  request: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();

    const { id } = await params;
    const body = await request.json();

    // Find existing blog
    const existingBlog = await Blog.findById(id);
    if (!existingBlog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    // Check if user is author or admin
    const isAuthor = existingBlog.author.toString() === request.user?._id;
    const isAdmin = ["admin", "super_admin"].includes(request.user?.role || "");

    if (!isAuthor && !isAdmin) {
      return NextResponse.json(
        { error: "You can only edit your own blogs" },
        { status: 403 },
      );
    }

    const input = readArticleInput(body);
    const article = {
      title: input.title ?? existingBlog.title,
      excerpt: input.excerpt ?? existingBlog.excerpt,
      content: input.content ?? existingBlog.content,
      category:
        input.category !== undefined ? input.category : existingBlog.category,
    };

    // Only a super admin can put a banned article back.
    const locked =
      existingBlog.status === "banned" && request.user?.role !== "super_admin";
    const status =
      !locked && ["draft", "published", "archived"].includes(body.status)
        ? body.status
        : existingBlog.status;

    const [problem] = Object.values(
      articleProblems(article, status === "published"),
    );
    if (problem) {
      return NextResponse.json({ error: problem }, { status: 400 });
    }

    const slug =
      article.title !== existingBlog.title
        ? await uniqueSlug(article.title, id)
        : existingBlog.slug;
    // Links to the earlier slug keep working; a title changed back takes its
    // slug back.
    const oldSlugs = [
      ...new Set([...(existingBlog.oldSlugs || []), existingBlog.slug]),
    ].filter((old) => old && old !== slug);

    const updatedBlog = await Blog.findByIdAndUpdate(
      id,
      {
        ...input,
        status,
        isPublished: status === "published",
        ...(body.seo && { seo: readSeoInput(body.seo, article) }),
        // findByIdAndUpdate skips the pre-save hook that works this out.
        ...(input.content !== undefined && {
          readingTime: readingTime(input.content),
        }),
        ...(slug !== existingBlog.slug && { slug, oldSlugs }),
        ...(status === "published" &&
          existingBlog.status !== "published" && { publishedAt: new Date() }),
      },
      { new: true, runValidators: true },
    ).populate("author", "name avatar bio");
    refreshPublicPages();

    return NextResponse.json({
      message: "Blog updated successfully",
      blog: updatedBlog,
    });
  } catch (error) {
    console.error("Update blog error:", error);

    return NextResponse.json(
      { error: "The article could not be saved. Please try again." },
      { status: 500 },
    );
  }
}

// DELETE - Delete blog (authenticated author/admin only)
async function deleteBlogHandler(
  request: AuthenticatedRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();

    const { id } = await params;

    // Find existing blog
    const existingBlog = await Blog.findById(id);
    if (!existingBlog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    // Check if user is author or admin
    const isAuthor = existingBlog.author.toString() === request.user?._id;
    const isAdmin = ["admin", "super_admin"].includes(request.user?.role || "");

    if (!isAuthor && !isAdmin) {
      return NextResponse.json(
        { error: "You can only delete your own blogs" },
        { status: 403 },
      );
    }

    await Blog.findByIdAndDelete(id);
    refreshPublicPages();

    return NextResponse.json({
      message: "Blog deleted successfully",
    });
  } catch (error) {
    console.error("Delete blog error:", error);
    return NextResponse.json(
      { error: "Failed to delete blog" },
      { status: 500 },
    );
  }
}

// Export handlers with appropriate middleware
export const GET = getBlogHandler;
export const PUT = requireAuth(updateBlogHandler);
export const DELETE = requireAuth(deleteBlogHandler);
