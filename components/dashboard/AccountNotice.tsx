import Link from "next/link";
import { primaryButton } from "./ui";

export function Notice({
  title,
  text,
  link,
}: {
  title: string;
  text: string;
  link: { href: string; label: string };
}) {
  return (
    <div className="max-w-xl py-14">
      <h1 className="font-display text-4xl text-gray-900">{title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-gray-600">{text}</p>
      <Link href={link.href} className={`mt-8 ${primaryButton}`}>
        {link.label}
      </Link>
    </div>
  );
}

/** Shown on member pages to anyone who is not an approved member. */
export default function AccountNotice({
  user,
  title,
  text,
}: {
  user: { status?: string } | null;
  /** For visitors who are not logged in. */
  title: string;
  text: string;
}) {
  if (!user) {
    return (
      <Notice
        title={title}
        text={text}
        link={{ href: "/login", label: "Log in" }}
      />
    );
  }
  if (user.status === "pending") {
    return (
      <Notice
        title="Your account is being reviewed"
        text="An admin will check your account soon. Once it is approved, you can write and publish articles. Until then, you can read everything on the site."
        link={{ href: "/blogs", label: "Read articles" }}
      />
    );
  }
  return (
    <Notice
      title="Your account is not active"
      text={`Your account has been ${user.status}. If you think this is a mistake, write to us.`}
      link={{ href: "/contact", label: "Contact us" }}
    />
  );
}
