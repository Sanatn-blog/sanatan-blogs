import { controlClass } from "@/components/auth/Field";

interface TextAreaProps {
  id: string;
  label: string;
  value: string;
  rows: number;
  maxLength?: number;
  lang?: string;
  hint?: string;
  error?: string;
  /** Shown at the end of the label row. */
  labelAside?: React.ReactNode;
  onChange: (value: string) => void;
}

export default function TextArea({
  id,
  label,
  hint,
  error,
  labelAside,
  onChange,
  ...input
}: TextAreaProps) {
  const note = error || hint;
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-4 text-sm">
        <label htmlFor={id} className="font-medium text-gray-900">
          {label}
        </label>
        {labelAside}
      </div>
      <textarea
        {...input}
        id={id}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={!!error}
        aria-describedby={note ? `${id}-note` : undefined}
        className={`${controlClass(!!error)} block resize-y py-3 text-base`}
      />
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
