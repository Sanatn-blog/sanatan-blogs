import { Fragment, type ReactNode } from "react";

/**
 * Renders the markup the article editor produces (see formatText in
 * app/write-blog/page.tsx) as React elements.
 *
 * Keep it that way: article text must never be inserted as HTML.
 */

type Block =
  | { type: "heading"; level: 2 | 3 | 4; text: string; id: string }
  | { type: "paragraph"; text: string }
  | { type: "quote"; text: string }
  | { type: "list"; ordered: boolean; start: number; items: string[] }
  | { type: "table"; rows: string[][] }
  | { type: "code"; text: string }
  | { type: "rule" };

const LONG_LINE = 120;

const hasHindi = (text: string) => /\p{Script=Devanagari}/u.test(text);

const lettersOnly = (text: string) =>
  text.toLowerCase().replace(/[^\p{L}\p{N}\p{M}]/gu, "");

const plainText = (text: string) =>
  text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\*\*|[*`]|~~/g, "");

/**
 * The text of a line that is emphasised as a whole, which is how most writers
 * here mark a subheading. Hindi writers use single asterisks, as on WhatsApp.
 * A danda (।) means it is a sentence or verse instead.
 */
function emphasisedLine(line: string): string | null {
  const match = line.match(/^(\*\*?)([^*]+)\1$/);
  if (!match || line.length > LONG_LINE || /[।॥]/.test(line)) return null;
  return match[1] === "**" || hasHindi(line) ? match[2].trim() : null;
}

/**
 * Some articles are written with one line break between paragraphs and some
 * with two. A long line is a paragraph of its own; short lines in a row stay
 * together, so the lines of a verse are not pulled apart.
 */
function splitParagraph(lines: string[]): string[] {
  const groups: string[] = [];
  let short: string[] = [];
  const flush = () => {
    if (short.length) groups.push(short.join("\n"));
    short = [];
  };
  for (const line of lines) {
    if (line.length > LONG_LINE) {
      flush();
      groups.push(line);
    } else {
      short.push(line);
      if (/[:\-–—]$/.test(line)) flush();
    }
  }
  flush();
  return groups;
}

const BULLET = /^[-*•]\s+(.+)$/;
const NUMBER = /^(\d{1,3})[.)]\s+(.+)$/;
const RULE = /^([-*_])\1{2,}$/;

export function parseArticle(content: string, title: string): Block[] {
  const lines = content.split(/\r?\n/).map((line) => line.trim());
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let headings = 0;
  // The editor numbers every item "1.", so items with text in between count on.
  let lastNumber = 0;

  const flush = () => {
    for (const text of splitParagraph(paragraph)) {
      blocks.push({ type: "paragraph", text });
    }
    paragraph = [];
  };
  const addHeading = (level: 2 | 3 | 4, text: string) =>
    blocks.push({ type: "heading", level, text, id: `section-${++headings}` });

  // Many articles open by repeating their title, often underlined.
  let i = lines.findIndex(Boolean);
  if (i >= 0 && lettersOnly(lines[i]) === lettersOnly(title)) {
    do i++;
    while (i < lines.length && (!lines[i] || RULE.test(lines[i])));
  }

  for (i = Math.max(i, 0); i < lines.length; i++) {
    const line = lines[i];
    let match: RegExpMatchArray | null;

    if (!line) {
      flush();
    } else if (line.startsWith("```")) {
      flush();
      const end = lines.findIndex((l, n) => n > i && l.startsWith("```"));
      const stop = end < 0 ? lines.length : end;
      blocks.push({
        type: "code",
        // From the source, to keep indentation.
        text: content.split(/\r?\n/).slice(i + 1, stop).join("\n"),
      });
      i = stop;
    } else if (RULE.test(line)) {
      flush();
      blocks.push({ type: "rule" });
    } else if ((match = line.match(/^(#{1,6})\s+(.+)$/))) {
      flush();
      const depth = match[1].length;
      addHeading(depth <= 2 ? 2 : depth === 3 ? 3 : 4, plainText(match[2]));
    } else if (line.startsWith(">")) {
      flush();
      const quote: string[] = [];
      for (; lines[i]?.startsWith(">"); i++) {
        quote.push(lines[i].replace(/^>\s?/, ""));
      }
      i--;
      blocks.push({ type: "quote", text: quote.join("\n") });
    } else if (/^\|.+\|$/.test(line)) {
      flush();
      const rows: string[][] = [];
      for (; /^\|.+\|$/.test(lines[i] ?? ""); i++) {
        if (/^[|\s:-]+$/.test(lines[i])) continue;
        rows.push(
          lines[i]
            .slice(1, -1)
            .split("|")
            .map((cell) => cell.trim()),
        );
      }
      i--;
      if (rows.length) blocks.push({ type: "table", rows });
    } else if (BULLET.test(line) || NUMBER.test(line)) {
      const ordered = NUMBER.test(line);
      const pattern = ordered ? NUMBER : BULLET;
      const items: string[] = [];
      let last = i;
      for (let n = i; n < lines.length; n++) {
        const item = lines[n].match(pattern);
        if (item) {
          items.push(item[ordered ? 2 : 1]);
          last = n;
        } else if (lines[n] || !pattern.test(lines[n + 1] ?? "")) {
          break;
        }
      }

      if (!ordered && items.length === 1) {
        // One dash is a citation or a signature, not a list.
        paragraph.push(line.replace(/^[-*•]\s+/, "– "));
        continue;
      }

      flush();
      const written = ordered ? parseInt(line, 10) : 1;
      const start = written === 1 && items.length === 1 ? lastNumber + 1 : written;
      const heading = ordered && items.length === 1 && emphasisedLine(items[0]);
      if (heading) {
        addHeading(2, `${start}. ${heading}`);
      } else {
        blocks.push({ type: "list", ordered, start, items });
      }
      if (ordered) lastNumber = items.length === 1 ? start : 0;
      i = last;
    } else {
      const heading = emphasisedLine(line);
      if (heading) {
        flush();
        addHeading(3, heading);
      } else {
        paragraph.push(line);
      }
    }
  }
  flush();
  return blocks;
}

/** Headings for a table of contents, or none if there are too few to help. */
export function tableOfContents(blocks: Block[]) {
  const headings = blocks.filter((block) => block.type === "heading");
  return headings.length >= 3 ? headings : [];
}

const safeUrl = (url: string) =>
  /^(https?:\/\/|\/(?!\/)|#|mailto:)/i.test(url.trim()) ? url.trim() : null;

const INLINE =
  /`([^`\n]+)`|!\[([^\]]*)\]\(((?:[^()\s]|\([^()\s]*\))+)\)|\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)|\*\*(?=\S)([\s\S]+?)\*\*|~~(?=\S)([\s\S]+?)~~|\*(?=\S)([^*]+?)\*|(https?:\/\/[^\s<>"')\]]+[^\s<>"')\].,;:!?।])|(\n)/g;

const linkClass =
  "break-words font-medium text-orange-700 underline decoration-orange-700/40 underline-offset-4 hover:decoration-orange-700";

function ArticleLink({ href, children }: { href: string; children: ReactNode }) {
  const external = /^https?:/i.test(href);
  return (
    <a
      href={href}
      className={linkClass}
      {...(external && {
        target: "_blank",
        rel: "noopener noreferrer nofollow ugc",
      })}
    >
      {children}
    </a>
  );
}

function inline(text: string): ReactNode {
  const nodes: ReactNode[] = [];
  let end = 0;

  for (const match of text.matchAll(INLINE)) {
    const [all, code, alt, src, label, href, bold, struck, emphasis, url] =
      match;
    if (match.index > end) nodes.push(text.slice(end, match.index));
    end = match.index + all.length;

    let node: ReactNode;
    if (code) {
      node = (
        <code className="rounded bg-gray-100 px-1.5 py-0.5 text-[0.9em]">
          {code}
        </code>
      );
    } else if (src) {
      // Writers can link images from any host, which next/image does not allow.
      node = safeUrl(src) ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="my-2 h-auto max-w-full rounded-lg"
        />
      ) : (
        alt
      );
    } else if (href) {
      const target = safeUrl(href);
      node = target ? (
        <ArticleLink href={target}>{inline(label)}</ArticleLink>
      ) : (
        inline(label)
      );
    } else if (bold) {
      node = <strong className="font-semibold text-gray-900">{inline(bold)}</strong>;
    } else if (struck) {
      node = <del>{inline(struck)}</del>;
    } else if (emphasis) {
      // Devanagari has no italic; a slanted one is hard to read.
      node = hasHindi(emphasis) ? (
        <em className="font-semibold not-italic text-gray-900">
          {inline(emphasis)}
        </em>
      ) : (
        <em>{inline(emphasis)}</em>
      );
    } else if (url) {
      node = <ArticleLink href={url}>{url}</ArticleLink>;
    } else {
      node = <br />;
    }
    nodes.push(node);
  }

  if (end < text.length) nodes.push(text.slice(end));
  return nodes.map((node, index) => <Fragment key={index}>{node}</Fragment>);
}

const headingClass = {
  2: "mt-12 text-2xl leading-snug sm:text-[1.75rem] sm:leading-snug",
  3: "mt-10 text-xl leading-snug sm:text-2xl sm:leading-snug",
  4: "mt-8 text-lg leading-snug sm:text-xl sm:leading-snug",
};

function ArticleBlock({ block }: { block: Block }) {
  switch (block.type) {
    case "heading": {
      const Tag = `h${block.level}` as const;
      return (
        <Tag
          id={block.id}
          className={`scroll-mt-24 text-pretty font-display text-gray-900 ${headingClass[block.level]}`}
        >
          {block.text}
        </Tag>
      );
    }
    case "paragraph":
      return <p className="mt-6">{inline(block.text)}</p>;
    case "quote":
      return (
        <blockquote className="mt-8 rounded-lg bg-orange-50 px-6 py-5 text-gray-900">
          {inline(block.text)}
        </blockquote>
      );
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List
          {...(block.ordered && { start: block.start })}
          className={`mt-6 space-y-2 pl-7 marker:text-gray-500 ${
            block.ordered ? "list-decimal" : "list-disc"
          }`}
        >
          {block.items.map((item, index) => (
            <li key={index} className="pl-1">
              {inline(item)}
            </li>
          ))}
        </List>
      );
    }
    case "table": {
      const [head, ...rows] = block.rows;
      return (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full text-left text-base">
            <thead className="border-b border-gray-300 text-gray-900">
              <tr>
                {head.map((cell, index) => (
                  <th key={index} scope="col" className="py-3 pr-6 font-semibold">
                    {inline(cell)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {rows.map((row, index) => (
                <tr key={index}>
                  {row.map((cell, n) => (
                    <td key={n} className="py-3 pr-6 align-top">
                      {inline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    case "code":
      return (
        <pre className="mt-8 overflow-x-auto rounded-lg bg-gray-100 p-5 text-base leading-relaxed text-gray-900">
          <code>{block.text}</code>
        </pre>
      );
    case "rule":
      return <hr className="mt-10 border-gray-200" />;
  }
}

export default function ArticleBody({
  blocks,
  lang,
}: {
  blocks: Block[];
  lang?: string;
}) {
  return (
    <div
      lang={lang}
      className="break-words text-lg leading-[1.8] text-gray-800 sm:text-xl sm:leading-[1.8] [&>:first-child]:mt-0"
    >
      {blocks.map((block, index) => (
        <ArticleBlock key={index} block={block} />
      ))}
    </div>
  );
}
