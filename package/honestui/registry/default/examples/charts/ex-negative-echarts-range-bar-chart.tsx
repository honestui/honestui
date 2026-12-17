"use client";

import { RangeBarChart, type ChartConfig } from "@/registry/default/charts/range-bar-chart";

// Scenario: Winter temperatures
const data = [
  { name: "Oslo", low: -12, high: -2 },
  { name: "Stockholm", low: -10, high: 1 },
  { name: "Helsinki", low: -14, high: -3 },
  { name: "Copenhagen", low: -4, high: 6 },
  { name: "Reykjavik", low: -5, high: 3 },
];

const chartConfig = {
  range: { label: "Temperature", colors: { light: ["#0284c7"], dark: ["#38bdf8"] } },
} satisfies ChartConfig;

export function NegativeRangeBarChart() {
  return (
    <RangeBarChart data={data} config={chartConfig} className="h-full w-full p-4">
      <RangeBarChart.Grid />
      <RangeBarChart.XAxis tickFormatter={(value) => `${value}°C`} />
      <RangeBarChart.YAxis />
      <RangeBarChart.Tooltip valueFormatter={(value) => `${value}°C`} />
      <RangeBarChart.Bars variant="soft" radius={5} />
    </RangeBarChart>
  );
}
