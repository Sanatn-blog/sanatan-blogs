import { createHmac } from "crypto";

/** Turns a request into what is kept about a visit. Nothing here is stored raw. */

const LIVE_HOST = "sanatanblogs.com";

/**
 * Local and preview sites use the same database as the live one. Their visits
 * must not be counted, whatever their environment variables say.
 */
export const isLiveSite = (request: Request) =>
  request.headers.get("host")?.replace(/^www\./, "") === LIVE_HOST;

const PAGES = new Set([
  "",
  "about",
  "authors",
  "blogs",
  "contact",
  "dashboard",
  "donate",
  "email-verified",
  "forgot-password",
  "login",
  "privacy",
  "register",
  "terms",
  "verify-email",
  "write-blog",
]);

/** The address to count, or null if it is no page of this site. */
export function countedPath(path: unknown) {
  if (typeof path !== "string" || !/^\/[\w\-/%.]{0,200}$/.test(path)) {
    return null;
  }
  const clean = path.replace(/\/+$/, "") || "/";
  const first = clean.split("/")[1];
  if (!PAGES.has(first)) return null;
  // What members look at in their own dashboard is nobody's business.
  return first === "dashboard" ? "/dashboard" : clean;
}

const BOT =
  /bot|crawl|spider|slurp|headless|lighthouse|preview|scrap|facebookexternalhit|curl|wget|python|axios|node-fetch|monitor|pingdom|uptime/i;

export const isBot = (userAgent: string) =>
  userAgent.length < 20 || BOT.test(userAgent);

export function deviceOf(userAgent: string) {
  if (/ipad|tablet|android(?!.*mobile)/i.test(userAgent)) return "Tablet";
  if (/mobi|iphone|android/i.test(userAgent)) return "Phone";
  return "Computer";
}

const SOURCES: [test: RegExp, name: string][] = [
  [/(^|\.)google\.|googlequicksearchbox/, "Google"],
  [/(^|\.)(facebook\.com|fb\.com|fb\.me)$|facebook\.katana/, "Facebook"],
  [/(^|\.)instagram\.com$|instagram\.android/, "Instagram"],
  [/(^|\.)(whatsapp\.com|wa\.me)$|com\.whatsapp/, "WhatsApp"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"],
  [/^t\.co$|(^|\.)(twitter|x)\.com$/, "X"],
  [/(^|\.)(telegram\.(org|me)|t\.me)$|org\.telegram/, "Telegram"],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, "LinkedIn"],
  [/(^|\.)bing\.com$/, "Bing"],
  [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"],
  [/(^|\.)(chatgpt|openai)\.com$/, "ChatGPT"],
];

export const DIRECT = "Direct";

/** Where a visitor came from: a name for the well-known, else the site. */
export function sourceOf(referrer: unknown, ownHost: string) {
  if (typeof referrer !== "string" || !referrer) return DIRECT;
  let host: string;
  try {
    host = new URL(referrer).hostname.toLowerCase();
  } catch {
    return DIRECT;
  }
  const site = (name: string) => name.replace(/^www\./, "").replace(/:\d+$/, "");
  if (!host || site(host) === site(ownHost)) return DIRECT;
  const known = SOURCES.find(([test]) => test.test(host));
  return known ? known[1] : site(host).slice(0, 80);
}

/** The same for one visitor all day, and different the next day. */
export function visitorId(day: string, address: string, userAgent: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set");
  return createHmac("sha256", secret)
    .update(`visit|${day}|${address}|${userAgent}`)
    .digest("base64url")
    .slice(0, 24);
}
