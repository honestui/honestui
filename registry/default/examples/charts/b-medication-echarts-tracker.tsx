"use client";

import { Tracker, type ChartConfig } from "@/registry/default/charts/tracker";

// Scenario: Four weeks of doses as beads, one row for each week
const WEEKS = 4;
const missed = new Set([13, 20]);
const late = new Set([5, 9, 18]);
const weeks = Array.from({ length: WEEKS }, (_, week) =>
  Array.from({ length: 7 }, (_, day) => {
    const index = week * 7 + day;
    return { day: `Nov ${index + 2}`, status: missed.has(index) ? "missed" : late.has(index) ? "late" : "taken" };
  }),
);

const chartConfig = {
  taken: { label: "On time", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
  late: { label: "Late", colors: { light: ["#99f6e4"], dark: ["#115e59"] } },
  missed: { label: "Missed", colors: { light: ["#e4e4e7"], dark: ["#3f3f46"] } },
} satisfies ChartConfig;

const LEGEND = [
  { label: "On time", swatch: "bg-[#0d9488] dark:bg-[#2dd4bf]" },
  { label: "Late", swatch: "bg-[#99f6e4] dark:bg-[#115e59]" },
  { label: "Missed", swatch: "bg-[#e4e4e7] dark:bg-[#3f3f46]" },
];

const TAKEN = WEEKS * 7 - missed.size;

export function MedicationTracker() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-8 p-4 sm:flex-row sm:gap-16">
      <div className="flex flex-col items-center gap-1 sm:items-start">
        <span className="text-primary text-5xl leading-none font-semibold tracking-tighter sm:text-7xl">
          {TAKEN}
          <span className="text-muted-foreground text-2xl font-light">/{WEEKS * 7}</span>
        </span>
        <span className="text-muted-foreground text-xs">Doses in November</span>
        <div className="text-muted-foreground mt-4 flex gap-4 text-xs sm:flex-col sm:gap-2">
          {LEGEND.map(({ label, swatch }) => (
            <span key={label} className="flex items-center gap-2">
              <span aria-hidden className={`size-2.5 rounded-full ${swatch}`} />
              {label}
            </span>
          ))}
        </div>
      </div>
      <div className="flex w-full max-w-72 flex-col gap-2.5">
        <div aria-hidden className="text-muted-foreground grid grid-cols-7 gap-2.5 text-center text-[10px]">
          {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
            <span key={index}>{day}</span>
          ))}
        </div>
        {weeks.map((data, index) => (
          <Tracker
            key={index}
            data={data}
            config={chartConfig}
            statusKey="status"
            labelKey="day"
            height={32}
            gap={10}
            radius={99}
            ariaLabel={`Week ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
