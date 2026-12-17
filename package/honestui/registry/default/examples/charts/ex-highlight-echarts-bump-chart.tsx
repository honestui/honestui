"use client";

import { BumpChart, type ChartConfig } from "@/registry/default/charts/bump-chart";

// Scenario: Top search terms
const data = [
  { period: "Mon", table: 5, chair: 4, desk: 1, lamp: 3, rug: 2 },
  { period: "Tue", table: 4, chair: 5, desk: 2, lamp: 1, rug: 3 },
  { period: "Wed", table: 2, chair: 4, desk: 3, lamp: 1, rug: 5 },
  { period: "Thu", table: 3, chair: 5, desk: 1, lamp: 2, rug: 4 },
  { period: "Fri", table: 1, chair: 4, desk: 2, lamp: 3, rug: 5 },
];

const chartConfig = {
  table: { label: "Table", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  chair: { label: "Chair", colors: { light: ["#d4d4d8"], dark: ["#52525b"] } },
  desk: { label: "Desk", colors: { light: ["#d4d4d8"], dark: ["#52525b"] } },
  lamp: { label: "Lamp", colors: { light: ["#d4d4d8"], dark: ["#52525b"] } },
  rug: { label: "Rug", colors: { light: ["#d4d4d8"], dark: ["#52525b"] } },
} satisfies ChartConfig;

export function HighlightBumpChart() {
  return (
    <BumpChart data={data} config={chartConfig} xDataKey="period" className="h-full w-full p-4">
      <BumpChart.Grid />
      <BumpChart.XAxis />
      <BumpChart.YAxis />
      <BumpChart.Legend />
      <BumpChart.Tooltip />
      <BumpChart.Line dataKey="chair" dotSize={6} strokeWidth={1.5} curveType="smooth" />
      <BumpChart.Line dataKey="desk" dotSize={6} strokeWidth={1.5} curveType="smooth" />
      <BumpChart.Line dataKey="lamp" dotSize={6} strokeWidth={1.5} curveType="smooth" />
      <BumpChart.Line dataKey="rug" dotSize={6} strokeWidth={1.5} curveType="smooth" />
      <BumpChart.Line dataKey="table" dotSize={11} strokeWidth={3} curveType="smooth" />
    </BumpChart>
  );
}
