"use client";

import { WaffleChart, type ChartConfig } from "@/registry/default/charts/waffle-chart";

// Scenario: Checks passed
const data = [
  { name: "failed", value: 7 },
  { name: "passed", value: 93 },
];

const chartConfig = {
  failed: { label: "Failed", colors: { light: ["#dc2626"], dark: ["#f87171"] } },
  passed: { label: "Passed", colors: { light: ["#d4d4d8"], dark: ["#52525b"] } },
} satisfies ChartConfig;

export function CompactWaffleChart() {
  return (
    <WaffleChart data={data} config={chartConfig} rows={5} columns={20} className="h-full w-full p-4">
      <WaffleChart.Legend variant="square" />
      <WaffleChart.Tooltip />
      <WaffleChart.Cells fillFrom="top" radius={2} gap={2} />
    </WaffleChart>
  );
}
