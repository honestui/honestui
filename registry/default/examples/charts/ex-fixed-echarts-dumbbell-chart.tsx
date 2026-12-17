"use client";

import { DumbbellChart, type ChartConfig } from "@/registry/default/charts/dumbbell-chart";

// Scenario: Completion by lesson
const data = [
  { name: "Basics", start: 87, end: 95 },
  { name: "Layout", start: 62, end: 82 },
  { name: "Color", start: 69, end: 69 },
  { name: "Type", start: 55, end: 74 },
  { name: "Motion", start: 44, end: 63 },
  { name: "Export", start: 31, end: 56 },
];

const chartConfig = {
  start: { label: "First try", colors: { light: ["#d97706"], dark: ["#f59e0b"] } },
  end: { label: "After review", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
} satisfies ChartConfig;

export function FixedDumbbellChart() {
  return (
    <DumbbellChart
      data={data}
      config={chartConfig}
      min={0}
      max={100}
      changeFormatter={(value) => `${value} pp`}
      className="h-full w-full p-4"
    >
      <DumbbellChart.Grid />
      <DumbbellChart.XAxis tickFormatter={(value) => `${value}%`} />
      <DumbbellChart.YAxis />
      <DumbbellChart.Legend verticalAlign="top" align="left" />
      <DumbbellChart.Tooltip valueFormatter={(value) => `${value}%`} />
      <DumbbellChart.Dots radius={6} />
    </DumbbellChart>
  );
}
