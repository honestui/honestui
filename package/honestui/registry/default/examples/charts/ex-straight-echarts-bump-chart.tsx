"use client";

import { BumpChart, type ChartConfig } from "@/registry/default/charts/bump-chart";

// Scenario: Sales team standings
const data = [
  { period: "Q1", east: 3, west: 2, north: 1 },
  { period: "Q2", east: 2, west: 1, north: 3 },
  { period: "Q3", east: 1, west: 3, north: 2 },
  { period: "Q4", east: 1, west: 2, north: 3 },
];

const chartConfig = {
  east: { label: "East", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  west: { label: "West", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
  north: { label: "North", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
} satisfies ChartConfig;

export function StraightBumpChart() {
  return (
    <BumpChart data={data} config={chartConfig} xDataKey="period" className="h-full w-full p-4">
      <BumpChart.Grid />
      <BumpChart.XAxis />
      <BumpChart.YAxis />
      <BumpChart.Legend />
      <BumpChart.Tooltip />
      <BumpChart.Line dataKey="east" dotSize={11} />
      <BumpChart.Line dataKey="west" dotSize={11} />
      <BumpChart.Line dataKey="north" dotSize={11} />
    </BumpChart>
  );
}
