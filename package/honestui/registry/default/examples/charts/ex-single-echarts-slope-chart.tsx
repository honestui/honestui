"use client";

import { SlopeChart, type ChartConfig } from "@/registry/default/charts/slope-chart";

// Scenario: Time spent on routine tasks
const data = [
  { name: "Review", start: 48, end: 34 },
  { name: "Triage", start: 37, end: 21 },
  { name: "Search", start: 28, end: 20 },
  { name: "Export", start: 17, end: 12 },
  { name: "Setup", start: 8, end: 11 },
];

const chartConfig = {
  start: { label: "Before", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  end: { label: "After", colors: { light: ["#4f46e5"], dark: ["#818cf8"] } },
  line: { label: "Change", colors: { light: ["#4f46e5"], dark: ["#818cf8"] } },
} satisfies ChartConfig;

export function SingleSlopeChart() {
  return (
    <SlopeChart data={data} config={chartConfig} className="h-full w-full p-4">
      <SlopeChart.Labels />
      <SlopeChart.Tooltip valueFormatter={(value) => `${value} min`} />
      <SlopeChart.Lines radius={3} strokeWidth={1.5} />
    </SlopeChart>
  );
}
