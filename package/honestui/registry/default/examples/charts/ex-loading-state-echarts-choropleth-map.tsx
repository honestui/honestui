"use client";

import { ChoroplethMap, type ChartConfig } from "@/registry/default/charts/choropleth-map";

// Scenario: Loading

const chartConfig = {
  value: {
    label: "On time",
    colors: {
      light: ["#dbeafe", "#93c5fd", "#3b82f6", "#1d4ed8", "#1e3a8a"],
      dark: ["#172554", "#1e40af", "#2563eb", "#60a5fa", "#bfdbfe"],
    },
  },
} satisfies ChartConfig;

export function LoadingStateChoroplethMap() {
  return (
    <ChoroplethMap data={[]} config={chartConfig} isLoading className="h-full w-full p-4">
      <ChoroplethMap.Tooltip />
      <ChoroplethMap.Regions />
    </ChoroplethMap>
  );
}
