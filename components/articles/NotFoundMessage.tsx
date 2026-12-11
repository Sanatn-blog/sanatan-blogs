import Link from "next/link";
import { tiro } from "@/lib/fonts";

interface NotFoundMessageProps {
  title: string;
  link: { href: string; label: string };
  children: React.ReactNode;
}

export default function NotFoundMessage({
  title,
  link,
  children,
}: NotFoundMessageProps) {
  return (
    <div className={`${tiro.variable} min-h-screen bg-white`}>
      <div className="mx-auto max-w-[43rem] px-4 py-20 sm:px-6 sm:py-28">
        <h1 className="font-display text-4xl text-gray-900">{title}</h1>
        <p className="mt-4 text-lg text-gray-600">{children}</p>
        <Link
          href={link.href}
          className="mt-8 inline-flex min-h-12 items-center rounded-lg bg-orange-700 px-6 font-semibold text-white transition-colors hover:bg-orange-800"
        >
          {link.label}
        </Link>
      </div>
    </div>
  );
}
