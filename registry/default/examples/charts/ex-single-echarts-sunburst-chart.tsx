"use client";

import { SunburstChart, type ChartConfig } from "@/registry/default/charts/sunburst-chart";

// Scenario: Warehouse capacity
const data = [
  {
    name: "lower",
    children: [
      { name: "A", value: 240 },
      { name: "B", value: 155 },
      { name: "C", value: 95 },
    ],
  },
  {
    name: "middle",
    children: [
      { name: "D", value: 180 },
      { name: "E", value: 104 },
      { name: "F", value: 68 },
    ],
  },
  {
    name: "upper",
    children: [
      { name: "G", value: 86 },
      { name: "H", value: 72 },
    ],
  },
];

const chartConfig = {
  lower: { label: "Ground", colors: { light: ["#1e40af"], dark: ["#1e40af"] } },
  middle: { label: "First", colors: { light: ["#3b82f6"], dark: ["#3b82f6"] } },
  upper: { label: "Second", colors: { light: ["#93c5fd"], dark: ["#93c5fd"] } },
} satisfies ChartConfig;

export function SingleSunburstChart() {
  return (
    <SunburstChart data={data} config={chartConfig} className="h-full w-full p-4">
      <SunburstChart.Legend verticalAlign="top" />
      <SunburstChart.Tooltip />
      <SunburstChart.Center label="Pallets" />
      <SunburstChart.Rings innerRadius={46} gap={3} radius={4} />
    </SunburstChart>
  );
}
