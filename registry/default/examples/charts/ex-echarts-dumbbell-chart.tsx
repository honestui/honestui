"use client";

import { DumbbellChart, type ChartConfig } from "@/registry/default/charts/dumbbell-chart";

// Scenario: Renewal rates by market
const data = [
  { name: "Canada", start: 61, end: 79 },
  { name: "France", start: 55, end: 72 },
  { name: "Germany", start: 73, end: 84 },
  { name: "Italy", start: 64, end: 59 },
  { name: "Japan", start: 66, end: 88 },
  { name: "Spain", start: 52, end: 65 },
];

const chartConfig = {
  start: { label: "Last year", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
  end: { label: "This year", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
} satisfies ChartConfig;

export function ExampleDumbbellChart() {
  return (
    <DumbbellChart
      data={data}
      min={50}
      max={90}
      config={chartConfig}
      changeFormatter={(value) => `${value} pp`}
      className="h-full w-full p-4"
    >
      <DumbbellChart.Grid />
      <DumbbellChart.XAxis tickFormatter={(value) => `${value}%`} />
      <DumbbellChart.YAxis />
      <DumbbellChart.Legend />
      <DumbbellChart.Tooltip valueFormatter={(value) => `${value}%`} />
      <DumbbellChart.Dots />
    </DumbbellChart>
  );
}
