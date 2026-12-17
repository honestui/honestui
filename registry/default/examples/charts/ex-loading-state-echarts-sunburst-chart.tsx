"use client";

import { SunburstChart, type ChartConfig } from "@/registry/default/charts/sunburst-chart";

// Scenario: Loading

const chartConfig = {
  projects: { label: "Projects", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  library: { label: "Library", colors: { light: ["#059669"], dark: ["#10b981"] } },
  backups: { label: "Backups", colors: { light: ["#d97706"], dark: ["#f59e0b"] } },
  system: { label: "System", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
} satisfies ChartConfig;

export function LoadingStateSunburstChart() {
  return (
    <SunburstChart data={[]} config={chartConfig} isLoading className="h-full w-full p-4">
      <SunburstChart.Tooltip />
      <SunburstChart.Rings />
    </SunburstChart>
  );
}
