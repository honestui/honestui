"use client";

import { DumbbellChart, type ChartConfig } from "@/registry/default/charts/dumbbell-chart";

// Scenario: Loading

const chartConfig = {
  start: { label: "Last year", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
  end: { label: "This year", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
} satisfies ChartConfig;

export function LoadingStateDumbbellChart() {
  return (
    <DumbbellChart data={[]} config={chartConfig} isLoading className="h-full w-full p-4">
      <DumbbellChart.Grid />
      <DumbbellChart.XAxis />
      <DumbbellChart.YAxis />
      <DumbbellChart.Tooltip />
      <DumbbellChart.Dots />
    </DumbbellChart>
  );
}
