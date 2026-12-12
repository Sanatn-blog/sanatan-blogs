import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Payment from "@/models/Payment";
import { requireSuperAdmin, type AuthenticatedRequest } from "@/middleware/auth";
import { contains } from "@/lib/search";

/** What each tab holds. Checkouts opened and never finished count as pending. */
const STATUSES: Record<string, string[]> = {
  paid: ["paid"],
  pending: ["created", "attempted"],
  failed: ["failed"],
};

const sorts: Record<string, Record<string, 1 | -1>> = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  largest: { amount: -1, createdAt: -1 },
};

const FIELDS =
  "amount currency status name email phone isMonthly razorpayOrderId razorpayPaymentId createdAt";

// GET - Every donation, newest first, with how many are in each status
async function getDonationsHandler(request: AuthenticatedRequest) {
  try {
    const params = new URL(request.url).searchParams;
    const page = Math.max(1, Number(params.get("page")) || 1);
    const limit = Math.min(5000, Math.max(1, Number(params.get("limit")) || 20));
    const status = params.get("status") ?? "";
    const search = params.get("search")?.trim();
    const sort = sorts[params.get("sort") ?? ""] ?? sorts.newest;

    const filter = search
      ? {
          $or: ["name", "email", "phone", "razorpayPaymentId"].map((field) => ({
            [field]: contains(search),
          })),
        }
      : {};
    const query = STATUSES[status]
      ? { ...filter, status: { $in: STATUSES[status] } }
      : filter;

    await connectDB();
    const [donations, total, byStatus] = await Promise.all([
      Payment.find(query)
        .select(FIELDS)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Payment.countDocuments(query),
      // For the tabs, so of everything the search matches.
      Payment.aggregate<{ _id: string; count: number }>([
        { $match: filter },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
    ]);

    const counted = new Map(byStatus.map(({ _id, count }) => [_id, count]));
    const stats = Object.fromEntries(
      Object.entries(STATUSES).map(([tab, statuses]) => [
        tab,
        statuses.reduce((sum, status) => sum + (counted.get(status) ?? 0), 0),
      ]),
    );

    return NextResponse.json({
      donations,
      pagination: { total, pages: Math.ceil(total / limit) },
      stats,
    });
  } catch (error) {
    console.error("Error fetching donations:", error);
    return NextResponse.json(
      { error: "The donations could not be loaded." },
      { status: 500 },
    );
  }
}

export const GET = requireSuperAdmin(getDonationsHandler);
