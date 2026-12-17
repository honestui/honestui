"use client";

import { GanttChart, type ChartConfig } from "@/registry/default/charts/gantt-chart";

// Scenario: Exhibition calendar
const data = [
  { name: "Delivery", start: "2026-09-02", category: "event" },
  { name: "Installation", start: "2026-09-02", end: "2026-09-09", category: "show" },
  { name: "Press visit", start: "2026-09-08", category: "event" },
  { name: "Opening", start: "2026-09-09", category: "event" },
  { name: "Exhibition", start: "2026-09-09", end: "2026-09-26", category: "show" },
  { name: "Collection", start: "2026-09-28", category: "event" },
];

const chartConfig = {
  event: { label: "Milestone", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
  show: { label: "On site", colors: { light: ["#4f46e5"], dark: ["#818cf8"] } },
} satisfies ChartConfig;

export function MilestonesGanttChart() {
  return (
    <GanttChart data={data} config={chartConfig} className="h-full w-full p-4">
      <GanttChart.Grid />
      <GanttChart.XAxis />
      <GanttChart.YAxis />
      <GanttChart.Legend />
      <GanttChart.Tooltip />
      <GanttChart.Tasks radius={2} thickness={0.48} />
    </GanttChart>
  );
}
