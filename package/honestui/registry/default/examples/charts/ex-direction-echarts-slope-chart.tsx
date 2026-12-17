"use client";

import { SlopeChart, type ChartConfig } from "@/registry/default/charts/slope-chart";

// Scenario: Annual orders by branch
const data = [
  { name: "Midtown", start: 184, end: 224 },
  { name: "Waterfront", start: 152, end: 136 },
  { name: "Airport", start: 98, end: 164 },
  { name: "Park", start: 85, end: 85 },
  { name: "Hill", start: 60, end: 36 },
];

const chartConfig = {
  start: { label: "2025", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  end: { label: "2026", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  line: { label: "Change", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  increase: { label: "Up", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
  decrease: { label: "Down", colors: { light: ["#d97706"], dark: ["#f59e0b"] } },
  steady: { label: "Flat", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
} satisfies ChartConfig;

export function DirectionSlopeChart() {
  return (
    <SlopeChart data={data} config={chartConfig} className="h-full w-full p-4">
      <SlopeChart.Labels />
      <SlopeChart.Tooltip />
      <SlopeChart.Lines colorBy="direction" />
    </SlopeChart>
  );
}
