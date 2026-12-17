"use client";

import { DumbbellChart, type ChartConfig } from "@/registry/default/charts/dumbbell-chart";

// Scenario: Cycle time by line
const data = [
  { name: "Line A", start: 42, end: 36 },
  { name: "Line B", start: 51, end: 38 },
  { name: "Line C", start: 29, end: 32 },
  { name: "Line D", start: 58, end: 45 },
  { name: "Line E", start: 47, end: 35 },
];

const chartConfig = {
  start: { label: "January", colors: { light: ["#475569"], dark: ["#94a3b8"] } },
  end: { label: "June", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
} satisfies ChartConfig;

export function ConnectedDumbbellChart() {
  return (
    <DumbbellChart data={data} config={chartConfig} className="h-full w-full p-4">
      <DumbbellChart.Grid />
      <DumbbellChart.XAxis tickFormatter={(value) => `${value} s`} />
      <DumbbellChart.YAxis />
      <DumbbellChart.Legend />
      <DumbbellChart.Tooltip valueFormatter={(value) => `${value} s`} />
      <DumbbellChart.Dots connector="end" strokeWidth={4} radius={6} />
    </DumbbellChart>
  );
}
