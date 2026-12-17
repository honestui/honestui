"use client";

import { ViolinPlot, type ChartConfig } from "@/registry/default/charts/violin-plot";

// Scenario: Loading

const chartConfig = {
  Phone: { label: "Phone", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  Tablet: { label: "Tablet", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  Laptop: { label: "Laptop", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  Desktop: { label: "Desktop", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
} satisfies ChartConfig;

export function LoadingStateViolinPlot() {
  return (
    <ViolinPlot data={[]} config={chartConfig} isLoading className="h-full w-full p-4">
      <ViolinPlot.Grid />
      <ViolinPlot.XAxis />
      <ViolinPlot.YAxis />
      <ViolinPlot.Tooltip />
      <ViolinPlot.Violins />
    </ViolinPlot>
  );
}
