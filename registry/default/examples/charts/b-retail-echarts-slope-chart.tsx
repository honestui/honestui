"use client";

import { SlopeChart, type ChartConfig } from "@/registry/default/charts/slope-chart";
import { useState } from "react";

// Scenario: Sales mix
const data = [
  { name: "Store", start: 48, end: 34 },
  { name: "Web", start: 28, end: 39 },
  { name: "App", start: 14, end: 21 },
  { name: "Phone", start: 10, end: 6 },
];

const chartConfig = {
  start: { label: "2024", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  end: { label: "2026", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  Store: { label: "Store", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  Web: { label: "Web", colors: { light: ["#059669"], dark: ["#10b981"] } },
  App: { label: "App", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
  Phone: { label: "Phone", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
} satisfies ChartConfig;

export function RetailSlopeChart() {
  const [values, setValues] = useState(true);
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Sales mix</span>
          <span className="text-muted-foreground text-xs">Share by channel</span>
        </div>
        <div
          role="group"
          aria-label="Endpoint labels"
          className="bg-muted inline-flex shrink-0 gap-0.5 rounded-lg p-0.5 text-xs"
        >
          {[
            { value: false, label: "Names" },
            { value: true, label: "Values" },
          ].map(({ value, label }) => (
            <button
              key={label}
              type="button"
              value={String(value)}
              aria-pressed={values === value}
              onClick={() => setValues(value)}
              className="text-muted-foreground hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground focus-visible:ring-ring cursor-pointer rounded-md px-2.5 py-1 font-medium tabular-nums outline-none focus-visible:ring-2 aria-pressed:shadow-xs motion-safe:transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <SlopeChart
        data={data}
        config={chartConfig}
        changeFormatter={(value) => `${value} pp`}
        className="min-h-48 w-full flex-1"
      >
        <SlopeChart.Labels showValues={values} />
        <SlopeChart.Tooltip valueFormatter={(value) => `${value}%`} />
        <SlopeChart.Lines />
      </SlopeChart>
    </div>
  );
}
