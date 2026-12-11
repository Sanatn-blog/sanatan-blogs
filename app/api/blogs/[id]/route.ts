import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { requireAuth, AuthenticatedRequest } from "@/middleware/auth";
import Blog from "@/models/Blog";
import User from "@/models/User";
import Comment from "@/models/Comment";
import { generateSlug } from "@/lib/slug";
import { readingTime } from "@/lib/articles";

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

    // Find blog by ID or slug
    console.log(
      "Searching for blog with query:",
      JSON.stringify(query, null, 2),
    );
    const blog = await Blog.findOne(query)
      .populate("author", "name avatar bio socialLinks")
      .populate("likes", "_id")
      .select(
        "title excerpt content featuredImage author category tags status isPublished publishedAt views likes readingTime seo createdAt updatedAt",
      )
      .lean<LeanBlog>();

    console.log("Blog found:", !!blog);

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

    // Update fields
    const allowedFields = [
      "title",
      "excerpt",
      "content",
      "category",
      "tags",
      "featuredImage",
      "status",
      "seo",
    ];

    const updateData: Record<string, unknown> = {};
    allowedFields.forEach((field) => {
      if (body[field] !== undefined) {
        // Transform SEO data if present
        if (field === "seo" && body[field]) {
          const seo = body[field];
          updateData[field] = {
            metaTitle: seo.title
              ? seo.title.substring(0, 60) // Truncate to 60 characters max
              : body.title
                ? body.title.substring(0, 60)
                : existingBlog.title.substring(0, 60),
            metaDescription: seo.description
              ? seo.description.substring(0, 160) // Truncate to 160 characters max
              : body.excerpt
                ? body.excerpt.substring(0, 160)
                : existingBlog.excerpt.substring(0, 160),
            metaKeywords: seo.keywords
              ? typeof seo.keywords === "string"
                ? seo.keywords
                    .split(",")
                    .map((k: string) => k.trim().toLowerCase())
                : seo.keywords
              : [],
          };
        } else {
          updateData[field] = body[field];
        }
      }
    });

    // findByIdAndUpdate skips the pre-save hook that works this out.
    if (typeof updateData.content === "string") {
      updateData.readingTime = readingTime(updateData.content);
    }

    // Update slug if title changed
    if (body.title && body.title !== existingBlog.title) {
      const baseSlug = generateSlug(body.title);

      // Ensure slug is unique
      let slug = baseSlug;
      let counter = 1;
      while (await Blog.findOne({ slug, _id: { $ne: id } })) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }
      updateData.slug = slug;
    }

    // If publishing for first time, set publication date
    if (body.status === "published" && existingBlog.status !== "published") {
      updateData.publishedAt = new Date();
      updateData.isPublished = true;
    }

    // If unpublishing, remove publication date
    if (body.status !== "published") {
      updateData.isPublished = false;
    }

    updateData.updatedAt = new Date();

    const updatedBlog = await Blog.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).populate("author", "name avatar bio email");

    return NextResponse.json({
      message: "Blog updated successfully",
      blog: updatedBlog,
    });
  } catch (error) {
    console.error("Update blog error:", error);

    if (error instanceof Error && error.name === "ValidationError") {
      return NextResponse.json(
        { error: "Validation failed", details: error.message },
        { status: 400 },
      );
    }

    return NextResponse.json(
      { error: "Failed to update blog" },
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
