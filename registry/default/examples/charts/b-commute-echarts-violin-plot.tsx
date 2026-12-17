"use client";

import { ViolinPlot, type ChartConfig } from "@/registry/default/charts/violin-plot";
import { useState } from "react";

// Scenario: Commute patterns
const data = [
  {
    name: "Express",
    values: [13, 14, 15, 15, 16, 16, 17, 17, 18, 18, 19, 20, 24, 26, 27, 27, 28, 28, 29, 29, 30, 31],
  },
  { name: "Local", values: [19, 20, 22, 23, 25, 26, 26, 26, 27, 28, 28, 29, 29, 30, 30, 31, 32, 33, 35, 38] },
  { name: "Shuttle", values: [12, 13, 13, 14, 14, 15, 15, 15, 16, 16, 17, 18, 18, 19, 20, 21, 22, 23, 24, 27] },
];

const chartConfig = {
  Express: { label: "Express", colors: { light: ["#4f46e5"], dark: ["#818cf8"] } },
  Local: { label: "Local", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
  Shuttle: { label: "Shuttle", colors: { light: ["#d97706"], dark: ["#f59e0b"] } },
} satisfies ChartConfig;

export function CommuteViolinPlot() {
  const [minutes, setMinutes] = useState(1);
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Morning trips</span>
          <span className="text-muted-foreground text-xs">Smoothing bandwidth</span>
        </div>
        <div
          role="group"
          aria-label="Bandwidth"
          className="bg-muted inline-flex shrink-0 gap-0.5 rounded-lg p-0.5 text-xs"
        >
          {[
            { value: 1, label: "1 min" },
            { value: 2, label: "2 min" },
            { value: 4, label: "4 min" },
          ].map(({ value, label }) => (
            <button
              key={label}
              type="button"
              value={String(value)}
              aria-pressed={minutes === value}
              onClick={() => setMinutes(value)}
              className="text-muted-foreground hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground focus-visible:ring-ring cursor-pointer rounded-md px-2.5 py-1 font-medium tabular-nums outline-none focus-visible:ring-2 aria-pressed:shadow-xs motion-safe:transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <ViolinPlot data={data} config={chartConfig} min={10} max={40} className="min-h-48 w-full flex-1">
        <ViolinPlot.Grid />
        <ViolinPlot.XAxis />
        <ViolinPlot.YAxis tickFormatter={(value) => `${value}m`} />
        <ViolinPlot.Tooltip valueFormatter={(value) => `${value} min`} />
        <ViolinPlot.Violins bandwidth={minutes} />
      </ViolinPlot>
    </div>
  );
}
