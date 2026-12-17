"use client";

import { BoxPlot, type ChartConfig } from "@/registry/default/charts/box-plot";

// Scenario: Loading

const chartConfig = {
  North: { label: "North", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  South: { label: "South", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  East: { label: "East", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  West: { label: "West", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  Central: { label: "Central", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
} satisfies ChartConfig;

export function LoadingStateBoxPlot() {
  return (
    <BoxPlot data={[]} config={chartConfig} isLoading className="h-full w-full p-4">
      <BoxPlot.Grid />
      <BoxPlot.XAxis />
      <BoxPlot.YAxis />
      <BoxPlot.Tooltip />
      <BoxPlot.Boxes />
    </BoxPlot>
  );
}
