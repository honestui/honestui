"use client";

import { RadialChart, type ChartConfig } from "@/registry/default/charts/radial-chart";

const chartConfig = {
  visitors: { label: "Visitors", colors: { light: ["#3b82f6"], dark: ["#60a5fa"] } },
} satisfies ChartConfig;

export function ExampleRadialChart() {
  return (
    <RadialChart
      className="h-full w-full p-4"
      data={[]}
      dataKey="visitors"
      nameKey="browser"
      config={chartConfig}
      innerRadius="38%"
      isLoading // [!code highlight]
    >
      <RadialChart.Bar />
    </RadialChart>
  );
}
