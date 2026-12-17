"use client";

import { DumbbellChart, type ChartConfig } from "@/registry/default/charts/dumbbell-chart";

// Scenario: Energy use after insulation
const data = [
  { name: "Hall", start: 84, end: 66 },
  { name: "Studio", start: 79, end: 55 },
  { name: "Loft", start: 91, end: 72 },
  { name: "Library", start: 61, end: 48 },
  { name: "Office", start: 57, end: 47 },
];

const chartConfig = {
  start: { label: "Before", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  end: { label: "After", colors: { light: ["#059669"], dark: ["#10b981"] } },
} satisfies ChartConfig;

export function HollowDumbbellChart() {
  return (
    <DumbbellChart data={data} config={chartConfig} className="h-full w-full p-4">
      <DumbbellChart.Grid />
      <DumbbellChart.XAxis tickFormatter={(value) => `${value} kWh`} />
      <DumbbellChart.YAxis />
      <DumbbellChart.Legend variant="circle" />
      <DumbbellChart.Tooltip valueFormatter={(value) => `${value} kWh`} />
      <DumbbellChart.Dots hollowStart radius={6} />
    </DumbbellChart>
  );
}
