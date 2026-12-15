"use client";

import { useState } from "react";
import { Check } from "honestui/icons";
import { dateRangeOptions } from "@/lib/dashboard/data";
import type { DateRangeKey } from "@/lib/dashboard/types";
import { savePreferredRange, useDateRange, usePreferredRange } from "./date-range-context";
import { ThemeToggle } from "./theme-toggle";

export function Preferences() {
  const preferred = usePreferredRange();
  const [temporary, setTemporary] = useState<DateRangeKey>();
  const { setRangeKey } = useDateRange();
  const [notice, setNotice] = useState("");

  function choose(key: DateRangeKey) {
    setRangeKey(key);
    const saved = savePreferredRange(key);
    setTemporary(saved ? undefined : key);
    setNotice(saved
      ? "Saved on this device."
      : "Applied for this visit. Browser storage is unavailable.");
  }

  return (
    <div className="divide-y border-y">
      <section className="flex items-center justify-between gap-6 py-6">
        <div>
          <h2 className="text-base font-semibold">Appearance</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            <span className="dark:hidden">Light</span><span className="hidden dark:inline">Dark</span> theme
          </p>
        </div>
        <ThemeToggle className="size-10 rounded-full border" />
      </section>
      <section className="py-6">
        <h2 className="text-base font-semibold" id="default-range">Default date range</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Choose the period to show when you open the dashboard.
        </p>
        <div role="group" aria-labelledby="default-range" className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {dateRangeOptions.map(({ key, label, comparisonLabel }) => (
            <button
              type="button"
              key={key}
              aria-pressed={key === (temporary ?? preferred)}
              onClick={() => choose(key)}
              className="flex min-w-0 cursor-pointer items-center justify-between gap-3 rounded-xl border p-4 text-start transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-pressed:border-transparent aria-pressed:bg-muted aria-pressed:hover:bg-foreground/10"
            >
              <span className="text-sm font-medium">
                {label}
                <span className="mt-1 block text-xs font-normal text-muted-foreground">vs. {comparisonLabel}</span>
              </span>
              {key === (temporary ?? preferred) && <Check aria-hidden className="size-4" />}
            </button>
          ))}
        </div>
        <p role="status" className="mt-3 text-sm text-muted-foreground">{notice}</p>
      </section>
    </div>
  );
}
