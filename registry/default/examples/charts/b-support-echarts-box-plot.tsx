"use client";

import { BoxPlot, type ChartConfig } from "@/registry/default/charts/box-plot";
import { useState } from "react";

// Scenario: First response time
const data = [
  { name: "Mon", values: [3, 6, 7, 8, 8, 10, 12, 15, 20, 44] },
  { name: "Tue", values: [4, 6, 9, 10, 10, 11, 13, 14, 20, 26] },
  { name: "Wed", values: [5, 7, 8, 10, 11, 14, 17, 22, 29, 47] },
  { name: "Thu", values: [2, 4, 5, 6, 8, 9, 12, 13, 14, 28] },
  { name: "Fri", values: [6, 9, 13, 16, 19, 21, 23, 25, 30, 54] },
];

const chartConfig = {
  Mon: { label: "Mon", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
  Tue: { label: "Tue", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
  Wed: { label: "Wed", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
  Thu: { label: "Thu", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
  Fri: { label: "Fri", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
} satisfies ChartConfig;

export function SupportBoxPlot() {
  const [visible, setVisible] = useState(true);
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">First response</span>
          <span className="text-muted-foreground text-xs">10 tickets per day</span>
        </div>
        <div
          role="group"
          aria-label="Outlier dots"
          className="bg-muted inline-flex shrink-0 gap-0.5 rounded-lg p-0.5 text-xs"
        >
          {[
            { value: true, label: "Show dots" },
            { value: false, label: "Hide dots" },
          ].map(({ value, label }) => (
            <button
              key={label}
              type="button"
              value={String(value)}
              aria-pressed={visible === value}
              onClick={() => setVisible(value)}
              className="text-muted-foreground hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground focus-visible:ring-ring cursor-pointer rounded-md px-2.5 py-1 font-medium tabular-nums outline-none focus-visible:ring-2 aria-pressed:shadow-xs motion-safe:transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <BoxPlot data={data} config={chartConfig} min={0} max={60} className="min-h-48 w-full flex-1">
        <BoxPlot.Grid />
        <BoxPlot.XAxis />
        <BoxPlot.YAxis tickFormatter={(value) => `${value} min`} />
        <BoxPlot.Tooltip valueFormatter={(value) => `${value} min`} />
        <BoxPlot.Boxes showOutliers={visible} />
      </BoxPlot>
    </div>
  );
}
