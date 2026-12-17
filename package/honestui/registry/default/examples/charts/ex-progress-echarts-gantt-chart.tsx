"use client";

import { GanttChart, type ChartConfig } from "@/registry/default/charts/gantt-chart";

// Scenario: Apartment renovation
const data = [
  { name: "Survey", start: "2026-05-01", end: "2026-05-05", category: "prep", progress: 100 },
  { name: "Permits", start: "2026-05-03", end: "2026-05-09", category: "prep", progress: 100 },
  { name: "Wiring", start: "2026-05-08", end: "2026-05-16", category: "work", progress: 75 },
  { name: "Plumbing", start: "2026-05-10", end: "2026-05-20", category: "work", progress: 40 },
  { name: "Painting", start: "2026-05-18", end: "2026-05-25", category: "finish", progress: 0 },
  { name: "Inspection", start: "2026-05-26", category: "finish" },
];

const chartConfig = {
  prep: { label: "Planning", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
  work: { label: "Construction", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  finish: { label: "Finishing", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
} satisfies ChartConfig;

export function ProgressGanttChart() {
  return (
    <GanttChart data={data} config={chartConfig} className="h-full w-full p-4">
      <GanttChart.Grid />
      <GanttChart.XAxis />
      <GanttChart.YAxis />
      <GanttChart.Legend />
      <GanttChart.Tooltip />
      <GanttChart.Tasks radius={5} showProgress />
    </GanttChart>
  );
}
