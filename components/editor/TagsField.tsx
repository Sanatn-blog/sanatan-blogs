"use client";

import { useState } from "react";
import { X } from "lucide-react";
import Field from "@/components/auth/Field";
import { secondaryButton } from "@/components/dashboard/ui";
import { LIMITS, cleanTag, isTag } from "@/lib/articleRules";

const suggestions: Record<string, string[]> = {
  Technology: ["programming", "ai", "web development", "mobile apps"],
  Spirituality: ["meditation", "yoga", "karma", "dharma", "sanskrit", "bhakti"],
  Culture: ["traditions", "festivals", "heritage", "music", "dance"],
  Philosophy: ["wisdom", "ethics", "hinduism", "buddhism", "vedanta"],
  Health: ["ayurveda", "yoga", "nutrition", "fitness", "mental health"],
  Education: ["learning", "teaching", "students", "research"],
  Lifestyle: ["habits", "mindfulness", "self-improvement", "productivity"],
  Art: ["painting", "sculpture", "music", "literature", "poetry"],
  Science: ["research", "discovery", "physics", "biology"],
  Politics: ["policy", "democracy", "social issues", "leadership"],
  Environment: ["climate change", "conservation", "green living", "ecology"],
};

export default function TagsField({
  value,
  category,
  onChange,
}: {
  value: string[];
  category: string;
  onChange: (tags: string[]) => void;
}) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const full = value.length >= LIMITS.tags;

  /** Takes one tag, or several separated by commas. */
  const add = (input: string) => {
    const tags = input.split(/[,،]/).map(cleanTag).filter(Boolean);
    const bad = tags.find((tag) => !isTag(tag));
    const next = [...new Set([...value, ...tags])];
    if (bad) {
      setError(
        bad.length > LIMITS.tag
          ? `Keep each tag within ${LIMITS.tag} characters.`
          : "Use only letters, numbers, spaces and hyphens.",
      );
    } else if (next.length > LIMITS.tags) {
      setError(`You can add up to ${LIMITS.tags} tags.`);
    } else {
      setError("");
      setText("");
      if (next.length > value.length) onChange(next);
    }
  };

  const ideas = (suggestions[category] || []).filter(
    (tag) => !value.includes(tag),
  );

  return (
    <div>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <Field
            id="tags"
            label="Tags"
            labelAside={
              <span className="tabular-nums text-gray-600">
                {value.length}/{LIMITS.tags}
              </span>
            }
            value={text}
            placeholder="For example, गीता"
            autoComplete="off"
            enterKeyHint="done"
            disabled={full}
            error={error}
            hint={
              full
                ? "Remove a tag to add another."
                : "Optional. Topics that help readers find your article."
            }
            onChange={(input) => {
              setError("");
              if (/[,،]/.test(input)) add(input);
              else setText(input);
            }}
            onBlur={() => text.trim() && add(text)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
              event.preventDefault();
              add(text);
            }}
          />
        </div>
        <button
          type="button"
          onClick={() => add(text)}
          disabled={!text.trim()}
          className={`mt-[1.625rem] min-h-12 ${secondaryButton}`}
        >
          Add
        </button>
      </div>

      {value.length > 0 && (
        <ul aria-label="Added tags" className="mt-3 flex flex-wrap gap-2">
          {value.map((tag) => (
            <li
              key={tag}
              className="flex max-w-full items-center rounded-full bg-orange-50 pl-3.5 text-sm text-gray-900"
            >
              <span className="truncate">{tag}</span>
              <button
                type="button"
                aria-label={`Remove the tag ${tag}`}
                onClick={() => onChange(value.filter((other) => other !== tag))}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-gray-600 hover:text-gray-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}

      {ideas.length > 0 && !full && (
        <div className="mt-4">
          <p id="tag-ideas" className="text-sm text-gray-600">
            Common in {category}
          </p>
          <ul aria-labelledby="tag-ideas" className="mt-2 flex flex-wrap gap-2">
            {ideas.map((tag) => (
              <li key={tag}>
                <button
                  type="button"
                  aria-label={`Add the tag ${tag}`}
                  onClick={() => onChange([...value, tag])}
                  className="min-h-10 rounded-full border border-gray-300 px-3.5 text-sm text-gray-700 transition-colors hover:border-orange-600 hover:text-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
                >
                  {tag}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
