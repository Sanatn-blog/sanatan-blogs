import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { type LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The rules for reading, writing and donating on Sanatan Blogs: your account, what you may post, who owns your articles and how we moderate.",
  alternates: { canonical: "/terms" },
};

const summary = [
  "Reading is free and needs no account. Writing needs an account with a verified email.",
  "You own what you write. You let us show it on Sanatan Blogs.",
  "Be respectful. Hateful, illegal or copied content is taken down.",
  "Articles share their writers’ views. They are not medical, legal or financial advice.",
];

const sections: LegalSection[] = [
  {
    id: "agreement",
    title: "Agreeing to these terms",
    content: (
      <>
        <p>
          These terms apply when you use Sanatan Blogs at sanatanblogs.com
          (“the site”, “we”, “us”). By reading, creating an account, writing,
          commenting or donating, you agree to them. If you do not agree,
          please do not use the site.
        </p>
        <p>
          How we handle your personal information is explained in our{" "}
          <Link href="/privacy">Privacy Policy</Link>, which is part of these
          terms.
        </p>
      </>
    ),
  },
  {
    id: "who-can-use",
    title: "Who can use the site",
    content: (
      <p>
        You need to be at least 13 years old to create an account. If you are
        under 18, you need the permission of a parent or guardian.
      </p>
    ),
  },
  {
    id: "account",
    title: "Your account",
    content: (
      <>
        <p>To write, comment, like or follow, you need an account. You agree to:</p>
        <ul>
          <li>give your real name and an email address you can reach</li>
          <li>keep your password to yourself</li>
          <li>take responsibility for what is done with your account</li>
          <li>
            tell us at once through the <Link href="/contact">contact page</Link>{" "}
            if you think someone else is using it
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "writing",
    title: "Writing and publishing",
    content: (
      <>
        <p>
          Once you verify your email, you can keep drafts and publish
          articles yourself, without waiting for review. Your published articles, comments and public
          profile can be seen by anyone, and search engines may list them.
        </p>
        <p>
          You can change or delete your own articles at any time. Copies may
          stay in search engines or in other people’s browsers for a while
          after you delete them, which we cannot control.
        </p>
      </>
    ),
  },
  {
    id: "conduct",
    title: "What you may not post",
    content: (
      <>
        <p>Do not post, or use the site to:</p>
        <ul>
          <li>share anything illegal, threatening, abusive or defamatory</li>
          <li>
            spread hatred against any person or group, including for their
            religion, caste, gender or community
          </li>
          <li>copy other people’s work without permission or credit</li>
          <li>share someone else’s private information</li>
          <li>post spam, advertising or misleading links</li>
          <li>pretend to be someone you are not</li>
          <li>
            get into accounts or parts of the site that are not yours, or
            disrupt how the site works, including with automated tools
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "moderation",
    title: "How we moderate",
    content: (
      <>
        <p>
          Our admins can take down an article or comment, or suspend an
          account, when it breaks these terms or harms the community. We
          decide this at our discretion, and we try to explain our reasons
          when we can.
        </p>
        <p>
          If you think we got it wrong, or want to report something, write to
          us through the <Link href="/contact">contact page</Link> with a link
          to it.
        </p>
      </>
    ),
  },
  {
    id: "your-content",
    title: "Who owns your writing",
    content: (
      <>
        <p>
          You keep the rights to everything you write. By publishing it here,
          you give us a free, non-exclusive, worldwide permission to:
        </p>
        <ul>
          <li>show, store and share it on the site</li>
          <li>
            show its title, summary and cover when we share or promote the
            site, for example on social media
          </li>
          <li>
            make technical changes, such as resizing pictures or adjusting
            layout, without changing what you said
          </li>
        </ul>
        <p>
          This permission ends when you delete the article, apart from copies
          we have already shared. You confirm that you have the right to
          publish what you post, including its pictures.
        </p>
      </>
    ),
  },
  {
    id: "reuse",
    title: "Reusing content from the site",
    content: (
      <p>
        Articles belong to their writers. To reuse one beyond a short quote,
        ask us or the writer first, and credit the writer with a link to the
        article. The Sanatan Blogs name and logo are ours and may not be used
        to suggest we endorse something.
      </p>
    ),
  },
  {
    id: "donations",
    title: "Donations",
    content: (
      <>
        <p>
          Donations are voluntary and help keep the site running. You do not
          receive goods or services in return. Payments are handled by
          Razorpay, under its own terms; we never see your card or bank
          details.
        </p>
        <p>
          If you were charged by mistake, write to us within 7 days through
          the <Link href="/contact">contact page</Link> and we will look into
          a refund.
        </p>
      </>
    ),
  },
  {
    id: "advice",
    title: "Articles are not professional advice",
    content: (
      <p>
        Articles share their writers’ own knowledge and views, not ours.
        Writing on health, yoga, Ayurveda, law or money is for general
        reading only. Talk to a qualified professional before acting on it,
        especially about your health.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Our responsibility",
    content: (
      <>
        <p>
          We provide the site “as is”. We work to keep it running and correct,
          but we cannot promise it will always be available, free of errors or
          that every article is accurate.
        </p>
        <p>
          As far as the law allows, we are not responsible for indirect or
          consequential loss from using the site, or for what other users
          post.
        </p>
      </>
    ),
  },
  {
    id: "ending",
    title: "Closing your account",
    content: (
      <p>
        You can ask us to close your account at any time through the{" "}
        <Link href="/contact">contact page</Link>. We may suspend or close an
        account that breaks these terms. When an account is closed, its
        articles and profile are no longer shown.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    content: (
      <p>
        We may update these terms as the site changes. When we do, we change
        the date at the top of this page, and for important changes we tell
        members by email or on the site. Using the site after a change means
        you accept the new terms.
      </p>
    ),
  },
  {
    id: "law",
    title: "Governing law",
    content: (
      <p>
        These terms are governed by the laws of India, and disputes about
        them are decided by courts in India.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      intro="The rules for reading, writing and donating on Sanatan Blogs, written to be read."
      updated="2026-12-12"
      summary={summary}
      sections={sections}
      other={{ href: "/privacy", label: "Privacy Policy" }}
    />
  );
}
