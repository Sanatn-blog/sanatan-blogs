import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import { requireAuth, AuthenticatedRequest } from "@/middleware/auth";
import Blog from "@/models/Blog";
import { readArticleInput, readSeoInput } from "@/lib/articleInput";
import { articleProblems } from "@/lib/articleRules";
import { uniqueSlug } from "@/lib/uniqueSlug";
import { refreshPublicPages } from "@/lib/publicCache";

// Force dynamic rendering and disable caching for fresh blog data
export const dynamic = "force-dynamic";
export const revalidate = 0;

// GET - List all published blogs with pagination and filtering (public endpoint)
async function getBlogsHandler(request: Request) {
  try {
    // Check for required environment variables
    if (!process.env.MONGODB_URI) {
      console.error("MONGODB_URI environment variable is not set");
      console.error(
        "Available env vars:",
        Object.keys(process.env).filter((k) => !k.includes("SECRET")),
      );
      return NextResponse.json(
        { error: "Database configuration error - MONGODB_URI not set" },
        { status: 500 },
      );
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const author = searchParams.get("author");
    const tag = searchParams.get("tag");
    const status = searchParams.get("status"); // New parameter for admin panel

    // Build query - allow all statuses if status parameter is provided (for admin)
    const query: Record<string, unknown> = {};

    if (!status) {
      // Public endpoint - only show published blogs
      query.status = "published";
      query.isPublished = true;
    } else if (status !== "all") {
      // Filter by specific status
      query.status = status;
    }

    if (category) query.category = category;
    if (author) query.author = author;
    if (tag) query.tags = { $in: [tag] };
    if (search) {
      query.$text = { $search: search };
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // These four reads are independent of each other. Run together they cost
    // one round trip to the database instead of four - which on a remote
    // cluster is most of this endpoint's response time.
    const [blogs, totalBlogs, categories, tagStats] = await Promise.all([
      Blog.find(query)
        .populate("author", "name avatar bio")
        .select(
          "title excerpt slug featuredImage author category tags status isPublished publishedAt views likes comments readingTime createdAt updatedAt",
        )
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      Blog.countDocuments(query),
      Blog.distinct("category", query),
      Blog.aggregate([
        { $match: query },
        { $unwind: "$tags" },
        { $group: { _id: "$tags", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 20 },
      ]),
    ]);

    const totalPages = Math.ceil(totalBlogs / limit);

    // The comments array is only here to be counted - the listing never needs
    // the ids themselves, so drop it rather than shipping one ObjectId per
    // comment per card to the browser.
    const blogsWithCommentCounts = blogs.map(({ comments, ...blog }) => ({
      ...blog,
      likesCount: Array.isArray(blog.likes) ? blog.likes.length : 0,
      commentCount: Array.isArray(comments) ? comments.length : 0,
    }));

    const response = {
      blogs: blogsWithCommentCounts,
      pagination: {
        currentPage: page,
        totalPages,
        totalBlogs,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
      categories,
      popularTags: tagStats.map((tag) => ({
        name: tag._id,
        count: tag.count,
      })),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Get blogs error:", error);
    console.error(
      "Error stack:",
      error instanceof Error ? error.stack : "No stack trace",
    );
    console.error(
      "Error name:",
      error instanceof Error ? error.name : "Unknown",
    );
    console.error(
      "Error message:",
      error instanceof Error ? error.message : String(error),
    );

    // Provide more specific error messages
    if (error instanceof Error) {
      if (error.message.includes("ECONNREFUSED")) {
        return NextResponse.json(
          {
            error: "Database connection failed. Please try again later.",
            details: error.message,
          },
          { status: 503 },
        );
      }

      if (error.message.includes("MONGODB_URI")) {
        return NextResponse.json(
          { error: "Database configuration error", details: error.message },
          { status: 500 },
        );
      }

      if (error.message.includes("timeout")) {
        return NextResponse.json(
          {
            error: "Request timeout. Please try again.",
            details: error.message,
          },
          { status: 408 },
        );
      }

      // Return detailed error in development/staging
      if (process.env.NODE_ENV !== "production") {
        return NextResponse.json(
          {
            error: "Failed to fetch blogs",
            details: error.message,
            stack: error.stack,
            name: error.name,
          },
          { status: 500 },
        );
      }
    }

    return NextResponse.json(
      { error: "Failed to fetch blogs. Please try again later." },
      { status: 500 },
    );
  }
}

// POST - Create new blog (approved members only)
async function createBlogHandler(request: AuthenticatedRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const publishing = body.status === "published";
    const article = readArticleInput(body);

    const [problem] = Object.values(articleProblems(article, publishing));
    if (problem) {
      return NextResponse.json({ error: problem }, { status: 400 });
    }

    const newBlog = new Blog({
      ...article,
      slug: await uniqueSlug(article.title || ""),
      author: request.user?._id,
      status: publishing ? "published" : "draft",
      seo: readSeoInput(body.seo, article),
      ...(publishing && { isPublished: true, publishedAt: new Date() }),
    });
    await newBlog.save();
    refreshPublicPages();
    await newBlog.populate("author", "name avatar bio");

    return NextResponse.json(
      { message: "Blog created successfully", blog: newBlog },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create blog error:", error);
    return NextResponse.json(
      { error: "The article could not be saved. Please try again." },
      { status: 500 },
    );
  }
}

export const POST = requireAuth(createBlogHandler);
