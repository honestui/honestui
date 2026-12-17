"use client";

import { RangeBarChart, type ChartConfig } from "@/registry/default/charts/range-bar-chart";

// Scenario: Salary bands by role
const data = [
  { name: "Support", low: 48, high: 84, marker: 67 },
  { name: "Operations", low: 62, high: 102, marker: 84 },
  { name: "Marketing", low: 74, high: 115, marker: 94 },
  { name: "Design", low: 88, high: 145, marker: 118 },
  { name: "Product", low: 106, high: 169, marker: 128 },
  { name: "Engineering", low: 115, high: 194, marker: 156 },
];

const chartConfig = {
  range: { label: "Salary band", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
} satisfies ChartConfig;

export function ExampleRangeBarChart() {
  return (
    <RangeBarChart min={40} max={200} data={data} config={chartConfig} className="h-full w-full p-4">
      <RangeBarChart.Grid />
      <RangeBarChart.XAxis tickFormatter={(value) => `$${value}k`} />
      <RangeBarChart.YAxis />
      <RangeBarChart.Tooltip valueFormatter={(value) => `$${value}k`} />
      <RangeBarChart.Bars markerLabel="Median" />
    </RangeBarChart>
  );
}
