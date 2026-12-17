"use client";

import { WaffleChart, type ChartConfig } from "@/registry/default/charts/waffle-chart";

// Scenario: Power generation
const data = [
  { name: "solar", value: 247 },
  { name: "wind", value: 186 },
  { name: "hydro", value: 99 },
  { name: "other", value: 41 },
];

const chartConfig = {
  solar: { label: "Solar", colors: { light: ["#d97706"], dark: ["#f59e0b"] } },
  wind: { label: "Wind", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
  hydro: { label: "Hydro", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  other: { label: "Other", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
} satisfies ChartConfig;

export function RoundingWaffleChart() {
  return (
    <WaffleChart data={data} config={chartConfig} className="h-full w-full p-4">
      <WaffleChart.Legend />
      <WaffleChart.Tooltip valueFormatter={(value) => `${value} MWh`} />
      <WaffleChart.Cells radius={0} gap={1} />
    </WaffleChart>
  );
}
