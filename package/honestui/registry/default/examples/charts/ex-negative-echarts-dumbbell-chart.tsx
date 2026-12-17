"use client";

import { DumbbellChart, type ChartConfig } from "@/registry/default/charts/dumbbell-chart";

// Scenario: Store profit or loss
const data = [
  { name: "Uptown", start: -12, end: 8 },
  { name: "Harbor", start: -8, end: 16 },
  { name: "Central", start: 8, end: 24 },
  { name: "East", start: 14, end: 6 },
  { name: "West", start: -19, end: -5 },
];

const chartConfig = {
  start: { label: "Q1", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  end: { label: "Q2", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
} satisfies ChartConfig;

export function NegativeDumbbellChart() {
  return (
    <DumbbellChart data={data} config={chartConfig} className="h-full w-full p-4">
      <DumbbellChart.Grid />
      <DumbbellChart.XAxis tickFormatter={(value) => `${value}k`} />
      <DumbbellChart.YAxis />
      <DumbbellChart.Legend />
      <DumbbellChart.Tooltip valueFormatter={(value) => `$${value}k`} />
      <DumbbellChart.Dots strokeWidth={1} radius={5} />
    </DumbbellChart>
  );
}
