"use client";

import { WaffleChart, type ChartConfig } from "@/registry/default/charts/waffle-chart";

// Scenario: Theater seats
const data = [
  { name: "sold", value: 49 },
  { name: "held", value: 8 },
  { name: "open", value: 15 },
];

const chartConfig = {
  sold: { label: "Sold", colors: { light: ["#4f46e5"], dark: ["#818cf8"] } },
  held: { label: "Held", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
  open: { label: "Available", colors: { light: ["#d4d4d8"], dark: ["#52525b"] } },
} satisfies ChartConfig;

export function SeatsWaffleChart() {
  return (
    <WaffleChart data={data} config={chartConfig} rows={6} columns={12} className="h-full w-full p-4">
      <WaffleChart.Legend verticalAlign="top" />
      <WaffleChart.Tooltip />
      <WaffleChart.Cells fillFrom="top" radius={5} gap={5} />
    </WaffleChart>
  );
}
