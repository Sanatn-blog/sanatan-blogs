/**
 * The edits behind the buttons of the article editor. They only add and remove
 * the marks that components/articles/ArticleBody.tsx understands.
 */

export interface Edit {
  /** The part of the text to replace. */
  start: number;
  end: number;
  text: string;
  /** What is selected afterwards. */
  from: number;
  to: number;
}

const BLOCK_MARK = /^(?:#{1,6}|>|[-*•]|\d{1,3}[.)])\s+/;

/** Adds a mark such as ** around the selection, or takes it away again. */
export function toggleInline(
  value: string,
  start: number,
  end: number,
  mark: string,
  placeholder: string,
): Edit {
  // Marks only work right next to the words.
  while (start < end && /\s/.test(value[start])) start++;
  while (end > start && /\s/.test(value[end - 1])) end--;
  const selected = value.slice(start, end);
  const size = mark.length;

  if (!selected) {
    const from = start + size;
    const text = mark + placeholder + mark;
    return { start, end, text, from, to: from + placeholder.length };
  }

  // For *, a neighbouring ** is bold and not the mark to take away.
  const marked = (before: string, after: string) =>
    before.endsWith(mark) &&
    after.startsWith(mark) &&
    !(mark === "*" && /(^|[^*])\*\*$/.test(before));

  if (marked(value.slice(0, start), value.slice(end))) {
    start -= size;
    end += size;
    return { start, end, text: selected, from: start, to: end - 2 * size };
  }
  const inner = selected.slice(size, -size);
  if (
    inner &&
    selected.startsWith(mark) &&
    selected.endsWith(mark) &&
    !inner.includes(mark) &&
    !(mark === "*" && /^\*\*[^*]/.test(selected))
  ) {
    return { start, end, text: inner, from: start, to: start + inner.length };
  }

  // A mark cannot reach over a blank line, so each line gets its own.
  const text = selected
    .split("\n")
    .map((line) => {
      const [, lead, words] = line.match(
        /^(\s*(?:(?:#{1,6}|>|[-*•]|\d{1,3}[.)])\s+)?)(.*?)\s*$/,
      )!;
      return words ? lead + mark + words + mark : line;
    })
    .join("\n");
  const single = !selected.includes("\n") && text === mark + selected + mark;
  return {
    start,
    end,
    text,
    from: start + (single ? size : 0),
    to: start + text.length - (single ? size : 0),
  };
}

export function lineEnd(value: string, at: number) {
  const next = value.indexOf("\n", at);
  return next < 0 ? value.length : next;
}

export type LineKind = "heading" | "subheading" | "list" | "numbers" | "quote";

const lineMark = (kind: LineKind, index: number) =>
  ({
    heading: "## ",
    subheading: "### ",
    list: "- ",
    numbers: `${index + 1}. `,
    quote: "> ",
  })[kind];

const hasMark: Record<LineKind, RegExp> = {
  heading: /^##\s+/,
  subheading: /^###\s+/,
  list: /^[-*•]\s+/,
  numbers: /^\d{1,3}[.)]\s+/,
  quote: /^>\s*/,
};

/** Turns the selected lines into headings, a list or a quote, or back. */
export function toggleLines(
  value: string,
  start: number,
  end: number,
  kind: LineKind,
): Edit {
  start = value.lastIndexOf("\n", start - 1) + 1;
  end = lineEnd(value, end);

  const lines = value.slice(start, end).split("\n");
  const single = lines.length === 1;
  const filled = lines.filter((line) => line.trim());
  const remove =
    filled.length > 0 && filled.every((line) => hasMark[kind].test(line));

  let index = 0;
  const text = lines
    .map((line) => {
      if (!line.trim() && !single) return line;
      if (remove) return line.replace(hasMark[kind], "");
      return lineMark(kind, index++) + line.replace(BLOCK_MARK, "");
    })
    .join("\n");
  const to = start + text.length;
  return { start, end, text, from: single ? to : start, to };
}

/** Puts something on lines of its own, with a blank line around it. */
export function insertBlock(value: string, at: number, block: string): Edit {
  const before = value.slice(0, at);
  const after = value.slice(at);
  const lead = !before.trim()
    ? ""
    : "\n".repeat(Math.max(0, 2 - before.match(/\n*$/)![0].length));
  const tail = "\n".repeat(
    Math.max(after.trim() ? 0 : 1, 2 - after.match(/^\n*/)![0].length),
  );
  const text = lead + block + tail;
  const to = at + text.length;
  return { start: at, end: at, text, from: to, to };
}

export function insertLink(value: string, start: number, end: number): Edit {
  const selected = value.slice(start, end).trim();
  const isUrl = /^https?:\/\/\S+$/.test(selected);
  const label = (!isUrl && selected) || "link text";
  const url = isUrl ? selected : "https://";
  const text = `[${label}](${url})`;
  // Select the half that still has to be filled in.
  const from = start + (isUrl ? 1 : label.length + 3);
  return {
    start,
    end,
    text,
    from,
    to: from + (isUrl ? label.length : url.length),
  };
}

/** Enter inside a list starts the next item; on an empty item it ends the list. */
export function continueList(value: string, caret: number): Edit | null {
  const start = value.lastIndexOf("\n", caret - 1) + 1;
  const match = value
    .slice(start, caret)
    .match(/^(\s*)([-*•]|>|(\d{1,3})([.)]))(\s+)(.*)$/);
  if (!match) return null;
  const [, indent, mark, number, dot, gap, words] = match;

  if (!words.trim()) {
    // Only when nothing follows the caret on this line.
    if (value[caret] && value[caret] !== "\n") return null;
    return { start, end: caret, text: "", from: start, to: start };
  }
  const next = number ? `${Number(number) + 1}${dot}` : mark;
  const text = `\n${indent}${next}${gap}`;
  const to = caret + text.length;
  return { start: caret, end: caret, text, from: to, to };
}
