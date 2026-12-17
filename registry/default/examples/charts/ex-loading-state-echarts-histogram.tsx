"use client";

import { Histogram, type ChartConfig } from "@/registry/default/charts/histogram";

// Scenario: Loading

const chartConfig = {
  count: { label: "Orders", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
} satisfies ChartConfig;

export function LoadingStateHistogram() {
  return (
    <Histogram data={[]} config={chartConfig} isLoading className="h-full w-full p-4">
      <Histogram.Grid />
      <Histogram.XAxis />
      <Histogram.YAxis />
      <Histogram.Tooltip />
      <Histogram.Bars />
    </Histogram>
  );
}
