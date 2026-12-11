/** Days run from midnight to midnight in India, wherever the server is. */
export const TIMEZONE = "Asia/Kolkata";

const DAY_MS = 24 * 60 * 60 * 1000;
const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: TIMEZONE });

/** Today as "2026-12-11". */
export const today = () => dayKey.format(Date.now());

/** The last `count` days as "2026-12-11", today last. */
export function lastDays(count: number) {
  const now = Date.now();
  return Array.from({ length: count }, (_, i) =>
    dayKey.format(now - (count - 1 - i) * DAY_MS),
  );
}
