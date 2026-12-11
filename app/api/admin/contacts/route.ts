import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Contact from "@/models/Contact";
import { requireAdmin } from "@/middleware/auth";
import { contains } from "@/lib/search";

// Force dynamic rendering for admin contacts
export const dynamic = "force-dynamic";
export const revalidate = 0;

const LIMIT = 20;
const noneYet = { new: 0, read: 0, replied: 0, archived: 0 };

async function getContactsHandler(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const status = searchParams.get("status") ?? "";
    const search = searchParams.get("search");

    const filter = search
      ? {
          $or: [
            { name: contains(search) },
            { email: contains(search) },
            { subject: contains(search) },
          ],
        }
      : {};
    const query = status in noneYet ? { ...filter, status } : filter;

    const [contacts, total, byStatus] = await Promise.all([
      Contact.find(query)
        .select("-ipAddress -userAgent")
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * LIMIT)
        .limit(LIMIT)
        .lean(),
      Contact.countDocuments(query),
      // For the status tabs, so of every message the search matches.
      Contact.aggregate<{ _id: string; count: number }>([
        { $match: filter },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
    ]);

    return NextResponse.json({
      contacts,
      pagination: { total, pages: Math.ceil(total / LIMIT) },
      stats: {
        ...noneYet,
        ...Object.fromEntries(byStatus.map(({ _id, count }) => [_id, count])),
      },
    });
  } catch (error) {
    console.error("Error fetching contacts:", error);
    return NextResponse.json(
      { error: "Failed to fetch contacts" },
      { status: 500 },
    );
  }
}

export const GET = requireAdmin(getContactsHandler);
