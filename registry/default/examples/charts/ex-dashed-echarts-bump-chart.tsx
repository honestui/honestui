"use client";

import { BumpChart, type ChartConfig } from "@/registry/default/charts/bump-chart";

// Scenario: Race positions by lap
const data = [
  { period: "L1", diaz: 2, liu: 3, patel: 1 },
  { period: "L2", diaz: 3, liu: 2, patel: 1 },
  { period: "L3", diaz: 3, liu: 1, patel: 2 },
  { period: "L4", diaz: 2, liu: 1, patel: 3 },
  { period: "L5", diaz: 1, liu: 2, patel: 3 },
  { period: "L6", diaz: 2, liu: 3, patel: 1 },
];

const chartConfig = {
  diaz: { label: "Díaz", colors: { light: ["#18181b"], dark: ["#fafafa"] } },
  liu: { label: "Liu", colors: { light: ["#0284c7"], dark: ["#38bdf8"] } },
  patel: { label: "Patel", colors: { light: ["#d97706"], dark: ["#f59e0b"] } },
} satisfies ChartConfig;

export function DashedBumpChart() {
  return (
    <BumpChart data={data} config={chartConfig} xDataKey="period" className="h-full w-full p-4">
      <BumpChart.Grid />
      <BumpChart.XAxis />
      <BumpChart.YAxis />
      <BumpChart.Legend />
      <BumpChart.Tooltip />
      <BumpChart.Line dataKey="diaz" />
      <BumpChart.Line dataKey="liu" strokeVariant="dashed" hollow />
      <BumpChart.Line dataKey="patel" strokeVariant="dotted" />
    </BumpChart>
  );
}
