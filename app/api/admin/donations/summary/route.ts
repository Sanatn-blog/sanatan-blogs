import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Payment from "@/models/Payment";
import { requireSuperAdmin, type AuthenticatedRequest } from "@/middleware/auth";
import { TIMEZONE, lastDays } from "@/lib/days";

const RANGES = [7, 30, 90];

/** Midnight in India at the start of this day. */
const startOf = (day: string) => new Date(`${day}T00:00:00+05:30`);

interface Day {
  _id: string;
  raised: number;
  donations: number;
}

// GET - Money raised per day, and the totals of a period
async function getSummaryHandler(request: AuthenticatedRequest) {
  try {
    const wanted = Number(new URL(request.url).searchParams.get("days"));
    const length = RANGES.includes(wanted) ? wanted : 30;
    const both = lastDays(length * 2);
    const days = both.slice(length);
    const before = both.slice(0, length);
    const since = startOf(days[0]);

    await connectDB();
    const [perDay, period, unfinished, allTime, first] = await Promise.all([
      Payment.aggregate<Day>([
        { $match: { status: "paid", createdAt: { $gte: startOf(both[0]) } } },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
                timezone: TIMEZONE,
              },
            },
            raised: { $sum: "$amount" },
            donations: { $sum: 1 },
          },
        },
      ]),
      Payment.aggregate<{ largest: number; donors: (string | null)[] }>([
        { $match: { status: "paid", createdAt: { $gte: since } } },
        {
          $group: {
            _id: null,
            largest: { $max: "$amount" },
            donors: { $addToSet: { $toLower: "$email" } },
          },
        },
      ]),
      Payment.countDocuments({
        status: { $in: ["created", "attempted"] },
        createdAt: { $gte: since },
      }),
      Payment.aggregate<{ raised: number; donations: number }>([
        { $match: { status: "paid" } },
        {
          $group: {
            _id: null,
            raised: { $sum: "$amount" },
            donations: { $sum: 1 },
          },
        },
      ]),
      Payment.findOne({ status: "paid" })
        .sort({ createdAt: 1 })
        .select("createdAt")
        .lean<{ createdAt: Date } | null>(),
    ]);

    const byDay = new Map(perDay.map((day) => [day._id, day]));
    const numbers = (of: string[], key: "raised" | "donations") =>
      of.map((day) => byDay.get(day)?.[key] ?? 0);
    const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

    return NextResponse.json({
      days,
      raised: numbers(days, "raised"),
      donations: numbers(days, "donations"),
      // Only once there is a whole earlier period to compare with.
      before:
        first && first.createdAt <= startOf(before[0])
          ? { raised: sum(numbers(before, "raised")) }
          : null,
      largest: period[0]?.largest ?? 0,
      // Donors who gave an email; the same email counts once.
      donors: period[0]?.donors.filter(Boolean).length ?? 0,
      unfinished,
      allTime: allTime[0] ?? { raised: 0, donations: 0 },
      since: first?.createdAt ?? null,
    });
  } catch (error) {
    console.error("Error fetching the donation summary:", error);
    return NextResponse.json(
      { error: "The donation totals could not be loaded." },
      { status: 500 },
    );
  }
}

export const GET = requireSuperAdmin(getSummaryHandler);
