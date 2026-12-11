"use client";

import { useRef, useState } from "react";
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  SquareCode,
  Strikethrough,
  Table,
} from "lucide-react";
import { hasHindi } from "@/components/articles/ArticleBody";
import { countWords, readingTime } from "@/lib/articleRules";
import {
  continueList,
  insertBlock,
  insertLink,
  lineEnd,
  toggleInline,
  toggleLines,
  type Edit,
} from "@/lib/markup";
import { uploadImage } from "@/lib/uploadImage";

type MakeEdit = (value: string, start: number, end: number) => Edit;

const inline =
  (mark: string, placeholder: string): MakeEdit =>
  (value, start, end) =>
    toggleInline(value, start, end, mark, placeholder);

const lines =
  (kind: Parameters<typeof toggleLines>[3]): MakeEdit =>
  (value, start, end) =>
    toggleLines(value, start, end, kind);

const block =
  (make: (selected: string) => string): MakeEdit =>
  (value, start, end) => {
    if (start === end) start = end = lineEnd(value, end);
    const edit = insertBlock(
      value.slice(0, start) + value.slice(end),
      start,
      make(value.slice(start, end)),
    );
    return { ...edit, end };
  };

const bold = inline("**", "bold text");
const italic = inline("*", "italic text");

const TABLE =
  "| Heading 1 | Heading 2 |\n| --- | --- |\n| Text | Text |\n| Text | Text |";

const tools = [
  [
    ["Heading", Heading2, lines("heading")],
    ["Subheading", Heading3, lines("subheading")],
  ],
  [
    ["Bold", Bold, bold, "Ctrl+B"],
    ["Italic", Italic, italic, "Ctrl+I"],
    ["Link", Link2, insertLink, "Ctrl+K"],
  ],
  [
    ["Bulleted list", List, lines("list")],
    ["Numbered list", ListOrdered, lines("numbers")],
    ["Quote or verse", Quote, lines("quote")],
  ],
  [
    ["Strikethrough", Strikethrough, inline("~~", "struck text")],
    ["Table", Table, block((selected) => `${selected && `${selected}\n\n`}${TABLE}`)],
    ["Dividing line", Minus, block((selected) => `${selected && `${selected}\n\n`}---`)],
    ["Code", Code, inline("`", "code")],
    ["Code block", SquareCode, block((selected) => `\`\`\`\n${selected || "code"}\n\`\`\``)],
  ],
] as [name: string, icon: typeof Bold, edit: MakeEdit, keys?: string][][];

const shortcuts: Record<string, MakeEdit> = {
  b: bold,
  i: italic,
  k: insertLink,
};

const toolButton =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600 sm:h-10 sm:w-10";

// The textarea and its hidden copy must wrap their lines alike.
const textClass =
  "col-start-1 row-start-1 min-w-0 whitespace-pre-wrap break-words px-4 py-5 text-lg leading-[1.8] sm:px-6";

/** The article text with its formatting buttons. Grows with the text. */
export default function ContentField({
  value,
  onChange,
  error,
}: {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  const textarea = useRef<HTMLTextAreaElement>(null);
  const picture = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [pictureError, setPictureError] = useState("");

  const apply = (make: (value: string, start: number, end: number) => Edit | null) => {
    const field = textarea.current!;
    const edit = make(field.value, field.selectionStart, field.selectionEnd);
    if (!edit) return false;
    const { start, end, text, from, to } = edit;
    const next = field.value.slice(0, start) + text + field.value.slice(end);

    field.focus({ preventScroll: true });
    field.setSelectionRange(start, end);
    // Deprecated, but the only way to keep the browser's undo working.
    if (text) document.execCommand("insertText", false, text);
    else if (start < end) document.execCommand("delete");
    if (field.value === next) {
      field.setSelectionRange(from, to);
    } else {
      onChange(next);
      requestAnimationFrame(() => field.setSelectionRange(from, to));
    }
    return true;
  };

  const addPictures = async (files: Iterable<File>) => {
    setPictureError("");
    for (const file of files) {
      setUploading((n) => n + 1);
      try {
        const url = await uploadImage(file);
        apply((value, _, end) => insertBlock(value, lineEnd(value, end), `![](${url})`));
      } catch (error) {
        setPictureError((error as Error).message);
      } finally {
        setUploading((n) => n - 1);
      }
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // While a Hindi keyboard is composing, Enter belongs to it.
    if (event.nativeEvent.isComposing) return;
    const shortcut = shortcuts[event.key.toLowerCase()];
    if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey) {
      if (shortcut) {
        event.preventDefault();
        apply(shortcut);
      }
    } else if (event.key === "Enter" && !event.shiftKey) {
      const changed = apply((value, start, end) =>
        start === end ? continueList(value, start) : null,
      );
      if (changed) event.preventDefault();
    }
  };

  const takePictures = (
    event: React.SyntheticEvent,
    { files }: DataTransfer,
  ) => {
    const pictures = [...files].filter((file) => file.type.startsWith("image/"));
    if (!pictures.length) return;
    event.preventDefault();
    addPictures(pictures);
  };

  const words = countWords(value);
  const lang = hasHindi(value) ? "hi" : undefined;

  return (
    <div>
      <label
        htmlFor="content"
        className="mb-1.5 block text-sm font-medium text-gray-900"
      >
        Article
      </label>
      <div
        className={`rounded-lg border focus-within:ring-2 ${
          error
            ? "border-red-600 focus-within:ring-red-600/25"
            : "border-gray-400 focus-within:border-orange-600 focus-within:ring-orange-600/25"
        }`}
      >
        <div
          role="group"
          aria-label="Formatting"
          className="sticky top-[65px] z-10 flex items-center overflow-x-auto rounded-t-lg border-b border-gray-200 bg-white p-1 sm:flex-wrap"
        >
          <button
            type="button"
            onClick={() => picture.current?.click()}
            className="mr-1 flex h-11 shrink-0 items-center gap-2 rounded-md px-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600 sm:h-10"
          >
            <ImagePlus className="h-5 w-5" aria-hidden />
            <span className="sr-only sm:not-sr-only">Add picture</span>
          </button>
          {tools.map((group, index) => (
            <div
              key={index}
              className="flex shrink-0 items-center border-l border-gray-200 px-1"
            >
              {group.map(([name, Icon, edit, keys]) => (
                <button
                  key={name}
                  type="button"
                  aria-label={name}
                  title={keys ? `${name} (${keys})` : name}
                  onClick={() => apply(edit)}
                  className={toolButton}
                >
                  <Icon className="h-5 w-5" aria-hidden />
                </button>
              ))}
            </div>
          ))}
          <input
            ref={picture}
            type="file"
            accept="image/*"
            multiple
            hidden
            aria-label="Pictures for the article"
            onChange={(event) => {
              const files = [...(event.target.files || [])];
              event.target.value = "";
              addPictures(files);
            }}
          />
        </div>
        <div className="grid grid-cols-1">
          <textarea
            ref={textarea}
            id="content"
            lang={lang}
            value={value}
            placeholder="Write in Hindi or English. Leave an empty line between paragraphs."
            aria-invalid={!!error}
            aria-describedby="content-note"
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={onKeyDown}
            onPaste={(event) => takePictures(event, event.clipboardData)}
            onDrop={(event) => takePictures(event, event.dataTransfer)}
            className={`${textClass} min-h-[26rem] resize-none overflow-hidden rounded-b-lg bg-white text-gray-900 placeholder:text-gray-500 focus:outline-none`}
          />
          {/* Gives the box the height of the text. */}
          <div aria-hidden lang={lang} className={`${textClass} invisible`}>
            {value}{" "}
          </div>
        </div>
      </div>
      <div
        id="content-note"
        className="mt-1.5 flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm text-gray-600"
      >
        {error ? (
          <p role="alert" className="text-red-700">
            {error}
          </p>
        ) : (
          <p className="tabular-nums">
            {words} {words === 1 ? "word" : "words"}
            {words > 0 && `, ${readingTime(value)} min read`}
          </p>
        )}
        {uploading > 0 && <p role="status">Adding your picture…</p>}
        {pictureError && (
          <p role="alert" className="text-red-700">
            {pictureError}
          </p>
        )}
      </div>
    </div>
  );
}
