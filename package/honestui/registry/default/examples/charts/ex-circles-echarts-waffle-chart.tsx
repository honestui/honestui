"use client";

import { WaffleChart, type ChartConfig } from "@/registry/default/charts/waffle-chart";

// Scenario: Survey responses
const data = [
  { name: "yes", value: 62 },
  { name: "maybe", value: 23 },
  { name: "no", value: 15 },
];

const chartConfig = {
  yes: { label: "Yes", colors: { light: ["#059669"], dark: ["#10b981"] } },
  maybe: { label: "Unsure", colors: { light: ["#d97706"], dark: ["#f59e0b"] } },
  no: { label: "No", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
} satisfies ChartConfig;

export function CirclesWaffleChart() {
  return (
    <WaffleChart data={data} config={chartConfig} className="h-full w-full p-4">
      <WaffleChart.Legend variant="circle" />
      <WaffleChart.Tooltip />
      <WaffleChart.Cells shape="circle" gap={4} />
    </WaffleChart>
  );
}
