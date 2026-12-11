import type { Author } from "@/lib/authors";

export default function AuthorLinks({ links }: { links: Author["links"] }) {
  if (links.length === 0) return null;

  return (
    <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
      {links.map(({ name, url }) => (
        <li key={name}>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer nofollow ugc"
            className="inline-block py-1 font-medium text-orange-700 underline-offset-4 hover:underline"
          >
            {name}
          </a>
        </li>
      ))}
    </ul>
  );
}
