import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";

const TAG = "public-content";

/**
 * How long cached data may be reused, in seconds. Edits made through the API
 * show at once (see refreshPublicPages); this only bounds how old view counts
 * and changes made directly in the database can get. Pages repeat the number
 * because Next.js needs `export const revalidate` to be a literal.
 */
const MAX_AGE = 300;

/**
 * Remembers a public database read between visits. The result goes through
 * JSON, so it has to be plain data. `read` must throw when it fails: a returned
 * fallback would be remembered as if it were the answer.
 */
export function cachePublic<Args extends unknown[], Result>(
  name: string,
  read: (...args: Args) => Promise<Result>,
) {
  return unstable_cache(read, [name], { tags: [TAG], revalidate: MAX_AGE });
}

/** Call after any write that changes what a visitor can see. */
export function refreshPublicPages() {
  revalidateTag(TAG, { expire: 0 });
  revalidatePath("/", "layout");
}

/**
 * For prerendered pages whose data did not load. Throwing makes Next.js keep
 * serving the last good copy instead of replacing it with an error message. A
 * build has no earlier copy, so there the message is rendered until the next
 * refresh.
 */
export function keepLastGoodPage(what: string) {
  const building = process.env.NEXT_PHASE === "phase-production-build";
  if (process.env.NODE_ENV === "production" && !building) {
    throw new Error(`${what} did not load`);
  }
}
