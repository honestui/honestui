"use client";

import { GanttChart, type ChartConfig } from "@/registry/default/charts/gantt-chart";

// Scenario: Loading

const chartConfig = {
  design: { label: "Design", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  build: { label: "Engineering", colors: { light: ["#059669"], dark: ["#10b981"] } },
  release: { label: "Release", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
} satisfies ChartConfig;

export function LoadingStateGanttChart() {
  return (
    <GanttChart data={[]} config={chartConfig} isLoading className="h-full w-full p-4">
      <GanttChart.Grid />
      <GanttChart.XAxis />
      <GanttChart.YAxis />
      <GanttChart.Tooltip />
      <GanttChart.Tasks />
    </GanttChart>
  );
}
