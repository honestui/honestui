"use client";

import { GanttChart, type ChartConfig } from "@/registry/default/charts/gantt-chart";

// Scenario: Product launch schedule
const data = [
  { name: "Research", start: "2026-06-01", end: "2026-06-06", category: "design" },
  { name: "Prototype", start: "2026-06-04", end: "2026-06-10", category: "design" },
  { name: "API", start: "2026-06-06", end: "2026-06-15", category: "build" },
  { name: "Interface", start: "2026-06-09", end: "2026-06-19", category: "build" },
  { name: "QA", start: "2026-06-16", end: "2026-06-23", category: "release" },
  { name: "Rollout", start: "2026-06-22", end: "2026-06-27", category: "release" },
  { name: "Launch", start: "2026-06-27", category: "release" },
];

const chartConfig = {
  design: { label: "Design", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  build: { label: "Engineering", colors: { light: ["#059669"], dark: ["#10b981"] } },
  release: { label: "Release", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
} satisfies ChartConfig;

export function ExampleGanttChart() {
  return (
    <GanttChart data={data} config={chartConfig} className="h-full w-full p-4">
      <GanttChart.Grid />
      <GanttChart.XAxis />
      <GanttChart.YAxis />
      <GanttChart.Legend />
      <GanttChart.Tooltip />
      <GanttChart.Tasks />
    </GanttChart>
  );
}
