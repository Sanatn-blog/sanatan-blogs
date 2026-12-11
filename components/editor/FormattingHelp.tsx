const marks = [
  ["## Heading", "A heading"],
  ["### Subheading", "A smaller heading"],
  ["**bold**", "Bold text"],
  ["*italic*", "Italic text; Hindi text becomes bold"],
  ["- item", "A bulleted list, one item on each line"],
  ["1. item", "A numbered list"],
  ["> text", "A quote or a verse"],
  ["[text](https://…)", "A link"],
  ["![description](https://…)", "A picture from another website"],
] as const;

export default function FormattingHelp() {
  return (
    <details className="border-y border-gray-200">
      <summary className="min-h-12 cursor-pointer py-3 font-medium text-gray-900 focus-visible:outline-2 focus-visible:outline-orange-600">
        Formatting help
      </summary>
      <div className="pb-5 text-sm text-gray-700">
        <p className="max-w-prose leading-relaxed">
          Select some text and press a button above it. Pressing the button
          again takes the formatting away. The buttons add small marks, which
          you can also type yourself. Readers never see them.
        </p>
        <dl className="mt-4 grid gap-x-6 gap-y-2 sm:grid-cols-[max-content_1fr]">
          {marks.map(([mark, meaning]) => (
            <div key={mark} className="contents">
              <dt>
                <code className="rounded bg-gray-100 px-1.5 py-0.5 text-gray-900">
                  {mark}
                </code>
              </dt>
              <dd className="mb-2 sm:mb-0">{meaning}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4">
          Keyboard: Ctrl+B bold, Ctrl+I italic, Ctrl+K link, Ctrl+S save. On a
          Mac, use Cmd.
        </p>
      </div>
    </details>
  );
}
