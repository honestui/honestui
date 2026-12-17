"use client";

import { GanttChart, type ChartConfig } from "@/registry/default/charts/gantt-chart";
import { useState } from "react";

// Scenario: Release roadmap
const data = [
  { name: "Interviews", start: "2026-08-01", end: "2026-08-07", category: "product", progress: 100 },
  { name: "Wireframes", start: "2026-08-05", end: "2026-08-12", category: "product", progress: 100 },
  { name: "Backend", start: "2026-08-07", end: "2026-08-20", category: "dev", progress: 72 },
  { name: "Client", start: "2026-08-11", end: "2026-08-23", category: "dev", progress: 45 },
  { name: "Testing", start: "2026-08-18", end: "2026-08-27", category: "qa", progress: 10 },
  { name: "Ship", start: "2026-08-28", category: "qa" },
];

const chartConfig = {
  product: { label: "Design", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
  dev: { label: "Engineering", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  qa: { label: "Release", colors: { light: ["#059669"], dark: ["#10b981"] } },
} satisfies ChartConfig;

export function RoadmapGanttChart() {
  const [progress, setProgress] = useState(true);
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">August release</span>
          <span className="text-muted-foreground text-xs">Launch on Aug 28</span>
        </div>
        <div
          role="group"
          aria-label="Roadmap view"
          className="bg-muted inline-flex shrink-0 gap-0.5 rounded-lg p-0.5 text-xs"
        >
          {[
            { value: false, label: "Plan" },
            { value: true, label: "Progress" },
          ].map(({ value, label }) => (
            <button
              key={label}
              type="button"
              value={String(value)}
              aria-pressed={progress === value}
              onClick={() => setProgress(value)}
              className="text-muted-foreground hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground focus-visible:ring-ring cursor-pointer rounded-md px-2.5 py-1 font-medium tabular-nums outline-none focus-visible:ring-2 aria-pressed:shadow-xs motion-safe:transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <GanttChart data={data} config={chartConfig} className="min-h-48 w-full flex-1">
        <GanttChart.Grid />
        <GanttChart.XAxis />
        <GanttChart.YAxis />
        <GanttChart.Tooltip />
        <GanttChart.Legend variant="circle" />
        <GanttChart.Tasks radius={4} showProgress={progress} />
      </GanttChart>
    </div>
  );
}
