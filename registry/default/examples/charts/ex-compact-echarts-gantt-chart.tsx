"use client";

import { GanttChart, type ChartConfig } from "@/registry/default/charts/gantt-chart";

// Scenario: Equipment bookings
const data = [
  { name: "Camera A", start: "2026-07-02", end: "2026-07-12", category: "kit" },
  { name: "Camera B", start: "2026-07-11", end: "2026-07-19", category: "kit" },
  { name: "Boom", start: "2026-07-03", end: "2026-07-14", category: "kit" },
  { name: "Mixer", start: "2026-07-06", end: "2026-07-14", category: "kit" },
  { name: "Tripod A", start: "2026-07-02", end: "2026-07-15", category: "kit" },
  { name: "Tripod B", start: "2026-07-15", end: "2026-07-25", category: "kit" },
  { name: "Monitor", start: "2026-07-09", end: "2026-07-19", category: "kit" },
  { name: "Lights", start: "2026-07-17", end: "2026-07-27", category: "kit" },
];

const chartConfig = {
  kit: { label: "Rental", colors: { light: ["#18181b"], dark: ["#fafafa"] } },
} satisfies ChartConfig;

export function CompactGanttChart() {
  return (
    <GanttChart data={data} config={chartConfig} className="h-full w-full p-4">
      <GanttChart.Grid />
      <GanttChart.XAxis />
      <GanttChart.YAxis />
      <GanttChart.Tooltip variant="frosted-glass" />
      <GanttChart.Tasks thickness={0.22} radius={10} />
    </GanttChart>
  );
}
