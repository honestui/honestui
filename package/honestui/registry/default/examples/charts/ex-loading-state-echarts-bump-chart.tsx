"use client";

import { BumpChart, type ChartConfig } from "@/registry/default/charts/bump-chart";

// Scenario: Loading

const chartConfig = {
  central: { label: "Central", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  harbor: { label: "Harbor", colors: { light: ["#059669"], dark: ["#10b981"] } },
  park: { label: "Park", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
  union: { label: "Union", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
} satisfies ChartConfig;

export function LoadingStateBumpChart() {
  return (
    <BumpChart data={[]} config={chartConfig} isLoading xDataKey="period" className="h-full w-full p-4">
      <BumpChart.Grid />
      <BumpChart.XAxis />
      <BumpChart.YAxis />
      <BumpChart.Tooltip />
    </BumpChart>
  );
}
