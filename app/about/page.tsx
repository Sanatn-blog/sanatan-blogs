import type { Metadata } from "next";
import Link from "next/link";
import ArticleCard from "@/components/articles/ArticleCard";
import WriteSection from "@/components/home/WriteSection";
import { getArticlePage, type Article } from "@/lib/articles";
import { tiro } from "@/lib/fonts";
import { keepLastGoodPage } from "@/lib/publicCache";

export const metadata: Metadata = {
  title: "About",
  description:
    "Sanatan Blogs is a place to read and write about Sanatan Dharma, the Vedas, Upanishads, yoga and daily life, in Hindi and English.",
  alternates: { canonical: "/about" },
};

// Served ready-made; edits show at once through refreshPublicPages.
export const revalidate = 300;

const container = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";

const uses = [
  {
    heading: "If you read",
    items: [
      "Every article is free, and you do not need an account.",
      "Search by word, or browse by category.",
      "With an account you can like, comment, bookmark and follow writers.",
    ],
  },
  {
    heading: "If you write",
    items: [
      "Write in Hindi or English, with a cover and images inside the article.",
      "Keep drafts until you are ready to publish.",
      "Get a notification when someone comments on your article or likes it.",
    ],
  },
];

const values = [
  {
    heading: "Quality",
    text: "Articles should be thoughtful and worth a reader’s time.",
  },
  {
    heading: "Respect",
    text: "Disagreement is welcome in the comments. Disrespect is not.",
  },
  {
    heading: "Trust",
    text: "Our admins can take down an article or suspend an account that harms the community.",
  },
];

function MostRead({ articles }: { articles: Article[] }) {
  if (articles.length === 0) return null;

  return (
    <section aria-labelledby="most-read" className="border-t border-gray-200">
      <div className={`${container} py-14 lg:py-20`}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2
            id="most-read"
            className="font-display text-3xl text-gray-900 sm:text-4xl"
          >
            Start with what others read most
          </h2>
          <Link
            href="/blogs"
            className="font-semibold text-orange-700 underline-offset-4 hover:underline"
          >
            All articles
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              sizes="(min-width: 1280px) 384px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default async function AboutPage() {
  const popular = await getArticlePage({ sort: "popular", page: 1 });
  if (!popular) keepLastGoodPage("About page");

  return (
    <div className={`${tiro.variable} min-h-screen bg-white`}>
      <section
        className={`${container} grid grid-cols-1 gap-8 py-10 sm:py-14 lg:grid-cols-2 lg:gap-16 lg:py-20`}
      >
        <h1 className="text-balance font-display text-4xl leading-[1.15] text-gray-900 sm:text-5xl sm:leading-[1.15]">
          A home for honest writing on Sanatan Dharma
        </h1>
        <div className="max-w-xl space-y-5 text-lg leading-relaxed text-gray-700">
          <p>
            Sanatan Blogs is where people read and write about the Vedas,
            Upanishads, Ramayan, yoga and how all of it touches daily life.
          </p>
          <p>
            We believe in authentic storytelling. Our mission is a secure,
            welcoming space where writers share what they have studied and
            lived, and where every voice has a chance to be heard.
          </p>
        </div>
      </section>

      <section className="border-t border-gray-200">
        <div
          className={`${container} grid grid-cols-1 gap-12 py-14 lg:grid-cols-2 lg:gap-16 lg:py-20`}
        >
          {uses.map(({ heading, items }) => (
            <div key={heading}>
              <h2 className="font-display text-3xl text-gray-900 sm:text-4xl">
                {heading}
              </h2>
              <ul className="mt-6 divide-y divide-gray-200 border-y border-gray-200">
                {items.map((item) => (
                  <li key={item} className="py-4 text-gray-700">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="values" className="bg-orange-50">
        <div className={`${container} py-14 lg:py-20`}>
          <h2
            id="values"
            className="font-display text-3xl text-gray-900 sm:text-4xl"
          >
            What we ask of everyone
          </h2>
          <dl className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3 lg:gap-16">
            {values.map(({ heading, text }) => (
              <div key={heading}>
                <dt className="text-lg font-semibold text-gray-900">
                  {heading}
                </dt>
                <dd className="mt-2 text-gray-700">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <MostRead articles={popular?.articles.slice(0, 3) ?? []} />

      <WriteSection />
    </div>
  );
}
