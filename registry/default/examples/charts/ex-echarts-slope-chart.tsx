"use client";

import { SlopeChart, type ChartConfig } from "@/registry/default/charts/slope-chart";

// Scenario: Commuting choices in two surveys
const data = [
  { name: "Car", start: 42, end: 33 },
  { name: "Train", start: 27, end: 30 },
  { name: "Bicycle", start: 8, end: 17 },
  { name: "Bus", start: 17, end: 12 },
  { name: "Walk", start: 6, end: 8 },
];

const chartConfig = {
  start: { label: "2019", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  end: { label: "2026", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  Car: { label: "Car", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  Train: { label: "Train", colors: { light: ["#059669"], dark: ["#10b981"] } },
  Bicycle: { label: "Bicycle", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
  Bus: { label: "Bus", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
  Walk: { label: "Walk", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
} satisfies ChartConfig;

export function ExampleSlopeChart() {
  return (
    <SlopeChart
      data={data}
      config={chartConfig}
      changeFormatter={(value) => `${value} pp`}
      className="h-full w-full p-4"
    >
      <SlopeChart.Labels />
      <SlopeChart.Tooltip valueFormatter={(value) => `${value}%`} />
      <SlopeChart.Lines />
    </SlopeChart>
  );
}
