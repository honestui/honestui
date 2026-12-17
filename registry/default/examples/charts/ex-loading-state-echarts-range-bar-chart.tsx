"use client";

import { RangeBarChart, type ChartConfig } from "@/registry/default/charts/range-bar-chart";

// Scenario: Loading

const chartConfig = {
  range: { label: "Salary band", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
} satisfies ChartConfig;

export function LoadingStateRangeBarChart() {
  return (
    <RangeBarChart data={[]} config={chartConfig} isLoading className="h-full w-full p-4">
      <RangeBarChart.Grid />
      <RangeBarChart.XAxis />
      <RangeBarChart.YAxis />
      <RangeBarChart.Tooltip />
      <RangeBarChart.Bars />
    </RangeBarChart>
  );
}
