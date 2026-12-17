"use client";

import { DumbbellChart, type ChartConfig } from "@/registry/default/charts/dumbbell-chart";
import { useState } from "react";

// Scenario: Feature adoption
const data = [
  { name: "Search", start: 61, end: 89 },
  { name: "Export", start: 35, end: 58 },
  { name: "History", start: 22, end: 49 },
  { name: "Filters", start: 26, end: 67 },
  { name: "Sharing", start: 12, end: 34 },
];

const chartConfig = {
  start: { label: "Day 1", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  end: { label: "Day 30", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
} satisfies ChartConfig;

export function AdoptionDumbbellChart() {
  const [gain, setGain] = useState(false);
  const sorted = [...data].sort((a, b) => (gain ? b.end - b.start - (a.end - a.start) : b.end - a.end));
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Feature adoption</span>
          <span className="text-muted-foreground text-xs">Share of 500 accounts</span>
        </div>
        <div
          role="group"
          aria-label="Sort features by"
          className="bg-muted inline-flex shrink-0 gap-0.5 rounded-lg p-0.5 text-xs"
        >
          {[
            { value: false, label: "Day 30" },
            { value: true, label: "Gain" },
          ].map(({ value, label }) => (
            <button
              key={label}
              type="button"
              value={String(value)}
              aria-pressed={gain === value}
              onClick={() => setGain(value)}
              className="text-muted-foreground hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground focus-visible:ring-ring cursor-pointer rounded-md px-2.5 py-1 font-medium tabular-nums outline-none focus-visible:ring-2 aria-pressed:shadow-xs motion-safe:transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <DumbbellChart
        data={sorted}
        config={chartConfig}
        min={0}
        max={100}
        changeFormatter={(value) => `${value} pp`}
        className="min-h-48 w-full flex-1"
      >
        <DumbbellChart.Grid />
        <DumbbellChart.XAxis tickFormatter={(value) => `${value}%`} />
        <DumbbellChart.YAxis />
        <DumbbellChart.Legend />
        <DumbbellChart.Tooltip valueFormatter={(value) => `${value}%`} />
        <DumbbellChart.Dots radius={5} strokeWidth={3} connector="end" />
      </DumbbellChart>
    </div>
  );
}
