"use client";

import { GanttChart, type ChartConfig } from "@/registry/default/charts/gantt-chart";

// Scenario: A print run
const data = [
  { name: "Copy", start: "2026-04-01", end: "2026-04-06", category: "task" },
  { name: "Layout", start: "2026-04-07", end: "2026-04-12", category: "task", dependsOn: ["Copy"] },
  { name: "Proof", start: "2026-04-13", end: "2026-04-16", category: "task", dependsOn: ["Layout"] },
  { name: "Print", start: "2026-04-17", end: "2026-04-23", category: "task", dependsOn: ["Proof"] },
  { name: "Ship", start: "2026-04-24", category: "task", dependsOn: ["Print"] },
];

const chartConfig = {
  task: { label: "Production", colors: { light: ["#059669"], dark: ["#10b981"] } },
} satisfies ChartConfig;

export function DependenciesGanttChart() {
  return (
    <GanttChart data={data} config={chartConfig} className="h-full w-full p-4">
      <GanttChart.Grid />
      <GanttChart.XAxis />
      <GanttChart.YAxis />
      <GanttChart.Tooltip />
      <GanttChart.Dependencies />
      <GanttChart.Tasks thickness={0.4} />
    </GanttChart>
  );
}
