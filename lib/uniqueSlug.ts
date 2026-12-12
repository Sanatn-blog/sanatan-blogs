import Blog from "@/models/Blog";
import { generateSlug } from "@/lib/slug";

/**
 * A slug for this title that no other article has, now or from an earlier
 * title, so that old links never lead to a different article.
 */
export async function uniqueSlug(title: string, articleId?: string) {
  const base = generateSlug(title);
  let slug = base;
  for (
    let n = 1;
    await Blog.exists({
      $or: [{ slug }, { oldSlugs: slug }],
      ...(articleId && { _id: { $ne: articleId } }),
    });
    n++
  ) {
    slug = `${base}-${n}`;
  }
  return slug;
}
