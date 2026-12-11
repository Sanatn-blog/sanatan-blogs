export interface Status {
  ok: boolean;
  text: string;
}

export function Section({
  id,
  title,
  text,
  children,
}: {
  id: string;
  title: string;
  text?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="grid gap-x-12 gap-y-6 border-t border-gray-200 py-10 lg:grid-cols-[16rem_minmax(0,36rem)]"
    >
      <div>
        <h2 id={id} className="font-display text-2xl text-gray-900">
          {title}
        </h2>
        {text && <p className="mt-1 text-gray-600">{text}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/** Says how a save went, next to the button that started it. */
export function StatusText({ status }: { status?: Status }) {
  return (
    <p
      role={status && !status.ok ? "alert" : "status"}
      className={`text-sm font-medium ${status?.ok ? "text-green-800" : "text-red-700"}`}
    >
      {status?.text}
    </p>
  );
}
