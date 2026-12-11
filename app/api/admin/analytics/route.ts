import { isValidObjectId } from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { lastDays } from "@/lib/days";
import connectDB from "@/lib/mongodb";
import { requireAdmin } from "@/middleware/auth";
import Blog from "@/models/Blog";
import Visit from "@/models/Visit";

export const dynamic = "force-dynamic";

const RANGES = [7, 30, 90];
const SHOWN = 10;
const ONLINE_MS = 5 * 60 * 1000;

type Counts = { _id: string | null; count: number }[];

const visitorsBy = (field: string) => [
  { $group: { _id: `$${field}`, count: { $sum: 1 } } },
  { $sort: { count: -1 as const, _id: 1 as const } },
];

/**
 * The most opened pages. Articles have two addresses, by id and by slug, which
 * count as one.
 */
async function namePages(pages: Counts) {
  const keys = pages.flatMap(({ _id }) => _id?.match(/^\/blogs\/(.+)$/)?.[1] ?? []);
  const articles = await Blog.find({
    $or: [
      { slug: { $in: keys } },
      { _id: { $in: keys.filter((key) => isValidObjectId(key)) } },
    ],
  })
    .select("title slug")
    .lean<{ _id: unknown; title: string; slug: string }[]>();
  const byKey = new Map(
    articles.flatMap((article) => [
      [String(article._id), article] as const,
      [article.slug, article] as const,
    ]),
  );

  const named = new Map<
    string,
    { path: string; title?: string; articleId?: string; count: number }
  >();
  for (const { _id, count } of pages) {
    const path = _id ?? "/";
    const article = byKey.get(path.replace(/^\/blogs\//, ""));
    const articleId = article && String(article._id);
    const key = articleId ?? path;
    const entry = named.get(key);
    if (entry) entry.count += count;
    else named.set(key, { path, title: article?.title, articleId, count });
  }
  return [...named.values()]
    .sort((a, b) => b.count - a.count)
    .slice(0, SHOWN);
}

// GET - Visitors, page views and where they came from
async function getAnalyticsHandler(request: NextRequest) {
  try {
    const wanted = Number(new URL(request.url).searchParams.get("days"));
    const length = RANGES.includes(wanted) ? wanted : 30;
    const both = lastDays(length * 2);
    const days = both.slice(length);
    const now = { $match: { day: { $gte: days[0] } } };

    await connectDB();
    const [perDay, sources, devices, countries, pages, online, first, views] =
      await Promise.all([
        Visit.aggregate<{ _id: string; visitors: number; views: number }>([
          { $match: { day: { $gte: both[0] } } },
          {
            $group: {
              _id: "$day",
              visitors: { $sum: 1 },
              views: { $sum: "$views" },
            },
          },
        ]),
        Visit.aggregate<Counts[number]>([now, ...visitorsBy("source")]),
        Visit.aggregate<Counts[number]>([now, ...visitorsBy("device")]),
        Visit.aggregate<Counts[number]>([now, ...visitorsBy("country")]),
        Visit.aggregate<Counts[number]>([
          now,
          { $unwind: "$pages" },
          ...visitorsBy("pages"),
          // More than is shown, as two addresses may be one article.
          { $limit: SHOWN * 5 },
        ]),
        Visit.countDocuments({
          last: { $gte: new Date(Date.now() - ONLINE_MS) },
        }),
        Visit.findOne().sort({ day: 1 }).select("day").lean(),
        Blog.aggregate<{ total: number }>([
          { $group: { _id: null, total: { $sum: "$views" } } },
        ]),
      ]);

    const byDay = new Map(perDay.map((day) => [day._id, day]));
    const numbers = (of: string[], key: "visitors" | "views") =>
      of.map((day) => byDay.get(day)?.[key] ?? 0);
    const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
    const before = both.slice(0, length);

    return NextResponse.json({
      days,
      visitors: numbers(days, "visitors"),
      views: numbers(days, "views"),
      // Only once there is a whole earlier period to compare with.
      before:
        first && first.day <= before[0]
          ? {
              visitors: sum(numbers(before, "visitors")),
              views: sum(numbers(before, "views")),
            }
          : null,
      online,
      since: first?.day ?? null,
      articleViews: views[0]?.total ?? 0,
      pages: await namePages(pages),
      sources: sources.slice(0, SHOWN),
      devices,
      countries: countries.slice(0, SHOWN),
    });
  } catch (error) {
    console.error("Analytics error:", error);
    return NextResponse.json(
      { error: "Could not load the analytics. Please try again." },
      { status: 500 },
    );
  }
}

export const GET = requireAdmin(getAnalyticsHandler);
