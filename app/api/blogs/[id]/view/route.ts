import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Blog from "@/models/Blog";
import { publishedBlogFilter } from "@/lib/blogLookup";

// POST - Count one view of a published article
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();
    const { id } = await params;

    const result = await Blog.updateOne(
      publishedBlogFilter(id),
      { $inc: { views: 1 } },
      // A view is not an edit; updatedAt is shown to search engines.
      { timestamps: false },
    );

    return new NextResponse(null, { status: result.matchedCount ? 204 : 404 });
  } catch (error) {
    console.error("View count error:", error);
    return new NextResponse(null, { status: 500 });
  }
}
