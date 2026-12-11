"use client";

import { useState } from "react";

const short = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});
const dayName = (day: string) => short.format(new Date(day));

/** A round number at or above the highest bar that halves to a whole one. */
function axisTop(highest: number) {
  if (highest <= 2) return 2;
  const unit = 10 ** Math.floor(Math.log10(highest));
  const top = [1, 2, 4, 6, 8, 10].find((n) => n * unit >= highest)! * unit;
  return top % 2 ? top + 1 : top;
}

/** One bar per day. Pointing at a bar, or moving to it by keyboard, names it. */
export default function DailyChart({
  label,
  days,
  values,
  name,
}: {
  /** What the chart shows, for screen readers. */
  label: string;
  days: string[];
  values: number[];
  /** What is counted, for "3 members". */
  name: (n: number) => string;
}) {
  const [active, setActive] = useState<number>();
  const top = axisTop(Math.max(...values));
  const last = days.length - 1;

  const move = (event: React.KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setActive((day = last) => Math.min(last, Math.max(0, day + step)));
  };

  return (
    <div className="flex gap-3">
      <div
        aria-hidden
        className="flex h-52 flex-col justify-between text-right text-xs leading-none tabular-nums text-gray-600"
      >
        {[top, top / 2, 0].map((tick) => (
          <span key={tick} className="-my-1.5">
            {tick.toLocaleString("en-IN")}
          </span>
        ))}
      </div>

      <div className="min-w-0 flex-1">
        <div
          tabIndex={0}
          role="group"
          aria-label={`${label}, ${dayName(days[0])} to today. Use the left and right arrow keys.`}
          onKeyDown={move}
          onFocus={(event) => {
            if (event.currentTarget.matches(":focus-visible")) setActive(last);
          }}
          onBlur={() => setActive(undefined)}
          onPointerLeave={() => setActive(undefined)}
          className="relative h-52 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600"
        >
          {[0, 50, 100].map((at) => (
            <div
              key={at}
              style={{ top: `${at}%` }}
              className="absolute inset-x-0 h-px bg-gray-200"
            />
          ))}
          <div className="absolute inset-0 flex">
            {values.map((value, i) => (
              <div
                key={days[i]}
                onPointerEnter={() => setActive(i)}
                onPointerDown={() => setActive(i)}
                className={`flex h-full flex-1 items-end justify-center ${
                  // Ninety bars leave no room for gaps on a phone.
                  days.length > 45 ? "sm:px-px" : "px-px"
                } ${
                  active === i ? "bg-orange-100/70" : ""
                }`}
              >
                <div
                  style={{ height: `${(value / top) * 100}%` }}
                  className="w-full max-w-3.5 rounded-t bg-orange-700"
                />
              </div>
            ))}
          </div>
          {active !== undefined && (
            <div
              role="status"
              style={{
                left: `${((active + 0.5) / days.length) * 100}%`,
                // Leans inwards near the edges, so it never leaves the card.
                transform: `translateX(-${(active / last) * 100}%)`,
              }}
              className="pointer-events-none absolute -top-3 z-10 whitespace-nowrap rounded-lg bg-gray-900 px-3 py-2 text-sm text-white shadow-lg"
            >
              <span className="font-semibold">{name(values[active])}</span>{" "}
              <span className="text-gray-300">
                {active === last ? "today" : dayName(days[active])}
              </span>
            </div>
          )}
        </div>
        <div
          aria-hidden
          className="mt-2 flex justify-between text-xs text-gray-600"
        >
          <span>{dayName(days[0])}</span>
          <span>{dayName(days[Math.floor(days.length / 2)])}</span>
          <span>Today</span>
        </div>
      </div>
    </div>
  );
}
