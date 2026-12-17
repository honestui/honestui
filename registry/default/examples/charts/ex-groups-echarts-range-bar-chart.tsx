"use client";

import { RangeBarChart, type ChartConfig } from "@/registry/default/charts/range-bar-chart";

// Scenario: Time in the studio
const data = [
  { name: "Portraits", low: 8, high: 11, category: "north" },
  { name: "Products", low: 10, high: 13, category: "south" },
  { name: "Food", low: 12, high: 15, category: "north" },
  { name: "Ceramics", low: 14, high: 17, category: "south" },
  { name: "Interviews", low: 16, high: 19, category: "north" },
];

const chartConfig = {
  north: { label: "North studio", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
  south: { label: "South studio", colors: { light: ["#d97706"], dark: ["#f59e0b"] } },
} satisfies ChartConfig;

export function GroupsRangeBarChart() {
  return (
    <RangeBarChart data={data} config={chartConfig} min={8} max={20} className="h-full w-full p-4">
      <RangeBarChart.Grid />
      <RangeBarChart.XAxis tickFormatter={(value) => `${value}:00`} />
      <RangeBarChart.YAxis />
      <RangeBarChart.Tooltip valueFormatter={(value) => `${value} h`} />
      <RangeBarChart.Legend verticalAlign="top" align="right" />
      <RangeBarChart.Bars radius={20} />
    </RangeBarChart>
  );
}
