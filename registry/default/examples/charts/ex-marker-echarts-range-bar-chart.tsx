"use client";

import { RangeBarChart, type ChartConfig } from "@/registry/default/charts/range-bar-chart";

// Scenario: Supplier lead times
const data = [
  { name: "Elm", low: 4, high: 12, marker: 6 },
  { name: "Vale", low: 6, high: 17, marker: 13 },
  { name: "Park", low: 8, high: 21, marker: 12 },
  { name: "Vista", low: 11, high: 24, marker: 18 },
  { name: "Cedar", low: 17, high: 30, marker: 25 },
];

const chartConfig = {
  range: { label: "Quote", colors: { light: ["#059669"], dark: ["#10b981"] } },
} satisfies ChartConfig;

export function MarkerRangeBarChart() {
  return (
    <RangeBarChart data={data} config={chartConfig} min={0} className="h-full w-full p-4">
      <RangeBarChart.Grid />
      <RangeBarChart.XAxis tickFormatter={(value) => `${value} d`} />
      <RangeBarChart.YAxis />
      <RangeBarChart.Tooltip valueFormatter={(value) => `${value} days`} />
      <RangeBarChart.Bars thickness={0.32} markerLabel="Usual" />
    </RangeBarChart>
  );
}
