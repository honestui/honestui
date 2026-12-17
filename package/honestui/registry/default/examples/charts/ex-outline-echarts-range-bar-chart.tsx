"use client";

import { RangeBarChart, type ChartConfig } from "@/registry/default/charts/range-bar-chart";

// Scenario: Ticket prices
const data = [
  { name: "Balcony", low: 25, high: 64 },
  { name: "Gallery", low: 42, high: 86 },
  { name: "Stalls", low: 55, high: 110 },
  { name: "Boxes", low: 90, high: 145 },
  { name: "Orchestra", low: 112, high: 180 },
];

const chartConfig = {
  range: { label: "Price", colors: { light: ["#18181b"], dark: ["#fafafa"] } },
} satisfies ChartConfig;

export function OutlineRangeBarChart() {
  return (
    <RangeBarChart data={data} config={chartConfig} className="h-full w-full p-4">
      <RangeBarChart.Grid />
      <RangeBarChart.XAxis tickFormatter={(value) => `$${value}`} />
      <RangeBarChart.YAxis />
      <RangeBarChart.Tooltip valueFormatter={(value) => `$${value}`} />
      <RangeBarChart.Bars variant="outline" radius={0} thickness={0.36} />
    </RangeBarChart>
  );
}
