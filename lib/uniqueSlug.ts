import Blog from "@/models/Blog";
import { generateSlug } from "@/lib/slug";

/** A slug for this title that no other article has. */
export async function uniqueSlug(title: string, articleId?: string) {
  const base = generateSlug(title);
  let slug = base;
  for (
    let n = 1;
    await Blog.exists({ slug, ...(articleId && { _id: { $ne: articleId } }) });
    n++
  ) {
    slug = `${base}-${n}`;
  }
  return slug;
}
