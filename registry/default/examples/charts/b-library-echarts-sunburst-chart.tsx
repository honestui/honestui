"use client";

import { SunburstChart, type ChartConfig } from "@/registry/default/charts/sunburst-chart";
import { useState } from "react";

// Scenario: Library loans
const data = [
  {
    name: "arts",
    children: [
      { name: "Print", value: 74 },
      { name: "Digital", value: 51 },
      { name: "Audio", value: 26 },
    ],
  },
  {
    name: "history",
    children: [
      { name: "Print", value: 163 },
      { name: "Digital", value: 41 },
      { name: "Audio", value: 38 },
    ],
  },
  {
    name: "science",
    children: [
      { name: "Print", value: 56 },
      { name: "Digital", value: 142 },
      { name: "Audio", value: 18 },
    ],
  },
  {
    name: "fiction",
    children: [
      { name: "Print", value: 212 },
      { name: "Digital", value: 126 },
      { name: "Audio", value: 85 },
    ],
  },
];

const chartConfig = {
  arts: { label: "Arts", colors: { light: ["#db2777"], dark: ["#ec4899"] } },
  history: { label: "History", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
  science: { label: "Science", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
  fiction: { label: "Fiction", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
} satisfies ChartConfig;

export function LibrarySunburstChart() {
  const [largest, setLargest] = useState(false);
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Loans by subject</span>
          <span className="text-muted-foreground text-xs">Print, digital and audio</span>
        </div>
        <div
          role="group"
          aria-label="Segment order"
          className="bg-muted inline-flex shrink-0 gap-0.5 rounded-lg p-0.5 text-xs"
        >
          {[
            { value: false, label: "Shelf" },
            { value: true, label: "Largest" },
          ].map(({ value, label }) => (
            <button
              key={label}
              type="button"
              value={String(value)}
              aria-pressed={largest === value}
              onClick={() => setLargest(value)}
              className="text-muted-foreground hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground focus-visible:ring-ring cursor-pointer rounded-md px-2.5 py-1 font-medium tabular-nums outline-none focus-visible:ring-2 aria-pressed:shadow-xs motion-safe:transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <SunburstChart data={data} config={chartConfig} className="min-h-48 w-full flex-1">
        <SunburstChart.Legend variant="circle" />
        <SunburstChart.Tooltip />
        <SunburstChart.Center label="Loans" />
        <SunburstChart.Rings sort={largest ? "descending" : "none"} innerRadius={37} radius={4} />
      </SunburstChart>
    </div>
  );
}
