import { Metadata } from "next";
import { getArticle } from "@/lib/articles";
import { SITE_URL } from "@/lib/siteUrl";
import { LIMITS } from "@/lib/articleRules";

const NOT_FOUND: Metadata = {
  title: "Blog Not Found",
  description: "The requested blog post could not be found.",
  robots: {
    index: false,
    follow: true,
  },
};

/**
 * The title the writer gave for search. Older articles hold a copy of the
 * article title cut to 60 characters instead, which reads as broken off.
 */
function searchTitle(title: string, metaTitle?: string) {
  const own = metaTitle?.trim();
  return own && own !== title.slice(0, LIMITS.seoTitle).trim() ? own : title;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  try {
    const { id } = await params;

    // The same read the page makes; it only reaches the database once.
    const blog = await getArticle(id);

    if (!blog) return NOT_FOUND;

    // Every page of an article names the same URL, whichever was requested.
    const canonical = blog.path;
    const shareUrl = `${SITE_URL}${canonical}`;
    const imageUrl = blog.image || `${SITE_URL}/og-image.jpg`;

    // Truncate description to optimal length (150-160 characters for best SEO)
    const metaDescription = blog.seo.metaDescription || blog.description;
    const truncatedDescription =
      metaDescription.length > 155
        ? `${metaDescription.substring(0, 152)}...`
        : metaDescription;

    // Generate focus keywords from title and tags
    const focusKeywords = [
      blog.title,
      ...blog.tags,
      blog.category,
      "Sanatan Dharma",
      "spiritual wisdom",
    ].slice(0, 10);

    const authorName = blog.author;
    const publishedTime = blog.publishedAt;
    const modifiedTime = blog.updatedAt;

    return {
      title: searchTitle(blog.title, blog.seo.metaTitle),
      description: truncatedDescription,
      keywords: blog.seo.metaKeywords?.length
        ? blog.seo.metaKeywords
        : focusKeywords,
      authors: [
        {
          name: authorName,
          url: blog.writer
            ? `${SITE_URL}/authors/${blog.writer.id}`
            : undefined,
        },
      ],
      creator: authorName,
      publisher: "Sanatan Blogs",
      category: blog.category,
      robots: {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-video-preview": -1,
          "max-image-preview": "large",
          "max-snippet": -1,
        },
      },
      openGraph: {
        title: blog.title,
        description: blog.description,
        url: shareUrl,
        siteName: "Sanatan Blogs",
        images: [
          {
            url: imageUrl,
            width: 1200,
            height: 630,
            alt: blog.title,
          },
        ],
        locale: blog.lang === "hi" ? "hi_IN" : "en_US",
        type: "article",
        publishedTime,
        modifiedTime,
        authors: [authorName],
        section: blog.category,
        tags: blog.tags,
      },
      twitter: {
        card: "summary_large_image",
        site: "@sanatan_blogs",
        creator: "@sanatan_blogs",
        title: blog.title,
        description: truncatedDescription,
        images: [imageUrl],
      },
      alternates: {
        // Always the same URL for a given article, whichever of its two URLs
        // was requested. The hi-IN alternate that used to sit here pointed at
        // /hi/blogs/..., a route this site does not have.
        canonical,
      },
      other: {
        "article:author": authorName,
        "article:published_time": publishedTime,
        "article:modified_time": modifiedTime,
        "article:section": blog.category,
        "article:tag": blog.tags.join(", "),
      },
    };
  } catch (error) {
    console.error("Error generating metadata:", error);
    return {
      title: "Blog | Sanatan Blogs",
      description:
        "Discover spiritual wisdom and ancient knowledge on Sanatan Blogs.",
      robots: {
        index: false,
        follow: true,
      },
    };
  }
}
