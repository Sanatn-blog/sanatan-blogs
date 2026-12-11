"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface FieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  /** Shown at the end of the label row, e.g. a "Forgot password?" link. */
  labelAside?: React.ReactNode;
  /** Replaces the default text size, for inputs such as one-time codes. */
  inputClassName?: string;
}

/** Shared look for inputs, selects and textareas. Add a text size. */
export const controlClass = (hasError: boolean) =>
  `min-h-12 w-full rounded-lg border bg-white px-3.5 text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 ${
    hasError
      ? "border-red-600 focus:ring-red-600/25"
      : "border-gray-400 focus:border-orange-600 focus:ring-orange-600/25"
  }`;

export default function Field({
  id,
  label,
  type = "text",
  onChange,
  error,
  hint,
  labelAside,
  inputClassName = "text-base",
  ...input
}: FieldProps) {
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === "password";
  const note = error || hint;

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-4 text-sm">
        <label htmlFor={id} className="font-medium text-gray-900">
          {label}
        </label>
        {labelAside}
      </div>
      <div className="relative">
        <input
          {...input}
          id={id}
          name={id}
          type={isPassword && revealed ? "text" : type}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={note ? `${id}-note` : undefined}
          className={`${controlClass(!!error)} ${inputClassName} ${
            isPassword ? "pr-12" : ""
          }`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed(!revealed)}
            aria-label={revealed ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-lg text-gray-500 hover:text-gray-900 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600"
          >
            {revealed ? (
              <EyeOff className="h-5 w-5" aria-hidden />
            ) : (
              <Eye className="h-5 w-5" aria-hidden />
            )}
          </button>
        )}
      </div>
      {note && (
        <p
          id={`${id}-note`}
          role={error ? "alert" : undefined}
          className={`mt-1.5 text-sm ${error ? "text-red-700" : "text-gray-600"}`}
        >
          {note}
        </p>
      )}
    </div>
  );
}
