import { NextRequest, NextResponse } from "next/server";
import { today } from "@/lib/days";
import connectDB from "@/lib/mongodb";
import {
  countedPath,
  deviceOf,
  isBot,
  isLiveSite,
  sourceOf,
  visitorId,
} from "@/lib/visits";
import Visit from "@/models/Visit";

/** Beyond this a day's visitor is a script, or a test. */
const MOST_VIEWS = 300;

const done = () => new NextResponse(null, { status: 204 });

// POST - Counts one page view
export async function POST(request: NextRequest) {
  if (!isLiveSite(request)) return done();
  try {
    const { headers } = request;
    const host = headers.get("host") ?? "";
    const origin = headers.get("origin");
    if (origin && !origin.endsWith(`//${host}`)) return done();

    const userAgent = headers.get("user-agent") ?? "";
    const { path, referrer } = await request.json().catch(() => ({}));
    const page = countedPath(path);
    if (!page || isBot(userAgent)) return done();

    const address =
      headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      headers.get("x-real-ip") ||
      "unknown";
    const country = headers.get("x-vercel-ip-country");
    const day = today();
    const now = new Date();
    const _id = visitorId(day, address, userAgent);

    await connectDB();
    const count = () =>
      Visit.updateOne(
        { _id, views: { $lt: MOST_VIEWS } },
        {
          $inc: { views: 1 },
          $set: { last: now },
          $push: { pages: page },
          $setOnInsert: {
            day,
            first: now,
            source: sourceOf(referrer, host),
            device: deviceOf(userAgent),
            ...(country && /^[A-Z]{2}$/.test(country) && { country }),
          },
        },
        { upsert: true },
      );
    try {
      await count();
    } catch (error) {
      // Either two first views at once, where a second try counts, or a
      // visitor at the limit, where it fails again and nothing is added.
      if ((error as { code?: number }).code !== 11000) throw error;
      await count().catch(() => {});
    }
  } catch (error) {
    console.error("Visit count error:", error);
  }
  return done();
}
