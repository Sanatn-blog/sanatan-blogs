import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { type LegalSection } from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "What Sanatan Blogs collects about you, why, who helps us run the site, how long we keep it and how to ask for a copy or deletion.",
  alternates: { canonical: "/privacy" },
};

const summary = [
  "You can read every article without an account, and we do not sell your information.",
  "We keep what you give us to run your account, and count visits without storing your IP address.",
  "What you publish, and your public profile, can be seen by anyone.",
  "You can ask for a copy of your information, or for your account to be deleted.",
];

const sections: LegalSection[] = [
  {
    id: "collect",
    title: "What we collect",
    content: (
      <>
        <h3>What you give us</h3>
        <ul>
          <li>
            <strong>Account:</strong> your name, username, email address and
            password. The password is stored only in scrambled (hashed) form,
            so nobody can read it, us included.
          </li>
          <li>
            <strong>Profile:</strong> anything you add, such as a photo, bio,
            location, expertise or links.
          </li>
          <li>
            <strong>What you do on the site:</strong> your articles and
            drafts, comments, likes, bookmarks and the writers you follow.
          </li>
          <li>
            <strong>Messages:</strong> your name, email and message when you
            use the contact form.
          </li>
          <li>
            <strong>Newsletter:</strong> your email address, if you subscribe.
          </li>
          <li>
            <strong>Donations:</strong> the amount, and your name and email if
            you choose to give them.
          </li>
        </ul>
        <h3>What we count when you visit</h3>
        <p>
          We count visits ourselves: the page opened, the site you came from,
          your country and whether you use a phone, tablet or computer. Your
          IP address and browser are used only to tell visitors apart on the
          same day and are not stored with these counts.
        </p>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use it",
    content: (
      <>
        <p>We use your information to:</p>
        <ul>
          <li>create your account, log you in and keep it secure</li>
          <li>show your articles, comments and profile to readers</li>
          <li>
            send emails you need, such as sign-up codes and password resets,
            and the newsletter if you subscribed
          </li>
          <li>notify you about comments, likes and new followers</li>
          <li>answer your messages and process donations</li>
          <li>understand which pages are read, to improve the site</li>
          <li>prevent spam and abuse, and meet legal duties</li>
        </ul>
        <p>We do not sell your information or use it for advertising.</p>
      </>
    ),
  },
  {
    id: "public",
    title: "What others can see",
    content: (
      <p>
        Your published articles, comments, name, username and the profile
        details you add, such as your photo, bio and links, are public, along
        with your follower count. Search engines may list them. Your
        email address, drafts and bookmarks are not shown to anyone.
      </p>
    ),
  },
  {
    id: "providers",
    title: "Who helps us run the site",
    content: (
      <>
        <p>
          A few companies process information for us, only to provide their
          service:
        </p>
        <ul>
          <li>
            <strong>Vercel</strong> hosts the site.
          </li>
          <li>
            <strong>MongoDB Atlas</strong> stores our database.
          </li>
          <li>
            <strong>Cloudinary</strong> stores pictures you upload.
          </li>
          <li>
            <strong>Razorpay</strong> handles donations. Your card and bank
            details go to Razorpay, never to us.
          </li>
          <li>
            <strong>Our email provider</strong> sends sign-up codes,
            notifications and the newsletter.
          </li>
          <li>
            <strong>Google Analytics</strong> may be used to understand how
            the site is used.
          </li>
        </ul>
        <p>
          Some of these companies store data outside India. We may also share
          information when the law requires it, or to protect people from
          harm.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and storage in your browser",
    content: (
      <ul>
        <li>
          <strong>Login:</strong> when you log in, we keep a cookie and a
          login token in your browser so you stay logged in. They are used for
          nothing else.
        </li>
        <li>
          <strong>Unsaved writing:</strong> while you write, the editor keeps
          a copy of unsaved text in your browser, so you do not lose it if the
          tab closes. It never leaves your device until you save.
        </li>
        <li>
          <strong>Analytics:</strong> if Google Analytics is used, it sets its
          own cookies. You can block or delete cookies in your browser
          settings; the site still works, but you will need to log in again.
        </li>
      </ul>
    ),
  },
  {
    id: "keep",
    title: "How long we keep it",
    content: (
      <ul>
        <li>
          Your account, profile and articles: until you delete them or ask us
          to close your account.
        </li>
        <li>Visit counts: about 13 months.</li>
        <li>
          Messages: as long as needed to answer them and keep a record of the
          conversation.
        </li>
        <li>
          Donation records: as long as the law requires us to keep accounts.
        </li>
      </ul>
    ),
  },
  {
    id: "security",
    title: "Keeping it safe",
    content: (
      <p>
        The site is served only over an encrypted connection (HTTPS),
        passwords are hashed, and only a few admins can reach member
        information. No system is completely secure, so please use a password
        you do not use elsewhere, and tell us if you notice anything wrong.
      </p>
    ),
  },
  {
    id: "rights",
    title: "Your choices and rights",
    content: (
      <>
        <ul>
          <li>
            Change your name, photo, bio, username and password in{" "}
            <Link href="/dashboard/settings">Settings</Link>.
          </li>
          <li>Edit or delete your articles and comments at any time.</li>
          <li>Stop the newsletter at any time by writing to us.</li>
          <li>
            Ask for a copy of your information, for something to be
            corrected, or for your account and its information to be deleted.
          </li>
        </ul>
        <p>
          For anything you cannot do yourself, write to us through the{" "}
          <Link href="/contact">contact page</Link> from the email address of
          your account. We reply within 30 days.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children",
    content: (
      <p>
        Accounts are for people aged 13 and over, and under 18 only with a
        parent’s or guardian’s permission. If you believe a child has given
        us information without that permission, tell us and we will delete it.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    content: (
      <p>
        When this policy changes, we update the date at the top of this page.
        For important changes, we also tell members by email or on the site.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="What we collect about you, why we need it and what you can do about it."
      updated="2026-12-12"
      summary={summary}
      sections={sections}
      other={{ href: "/terms", label: "Terms of Service" }}
    />
  );
}
