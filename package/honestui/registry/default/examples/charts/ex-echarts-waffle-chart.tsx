"use client";

import { WaffleChart, type ChartConfig } from "@/registry/default/charts/waffle-chart";

// Scenario: How new customers found us
const data = [
  { name: "search", value: 47 },
  { name: "referral", value: 28 },
  { name: "social", value: 16 },
  { name: "other", value: 9 },
];

const chartConfig = {
  search: { label: "Search", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  referral: { label: "Referral", colors: { light: ["#059669"], dark: ["#10b981"] } },
  social: { label: "Social", colors: { light: ["#d97706"], dark: ["#f59e0b"] } },
  other: { label: "Other", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
} satisfies ChartConfig;

export function ExampleWaffleChart() {
  return (
    <WaffleChart data={data} config={chartConfig} className="h-full w-full p-4">
      <WaffleChart.Legend />
      <WaffleChart.Tooltip />
      <WaffleChart.Cells />
    </WaffleChart>
  );
}
