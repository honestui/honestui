"use client";

import { SlopeChart, type ChartConfig } from "@/registry/default/charts/slope-chart";

// Scenario: Rainfall by station
const data = [
  { name: "Cove", start: 145, end: 106 },
  { name: "Plateau", start: 114, end: 148 },
  { name: "Harbor", start: 82, end: 58 },
  { name: "Valley", start: 62, end: 86 },
  { name: "Forest", start: 34, end: 25 },
];

const chartConfig = {
  start: { label: "March", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  end: { label: "April", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  line: { label: "Change", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  Cove: { label: "Cove", colors: { light: ["#0284c7"], dark: ["#38bdf8"] } },
  Plateau: { label: "Plateau", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  Harbor: { label: "Harbor", colors: { light: ["#059669"], dark: ["#10b981"] } },
  Valley: { label: "Valley", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
  Forest: { label: "Forest", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
} satisfies ChartConfig;

export function LabelsSlopeChart() {
  return (
    <SlopeChart data={data} config={chartConfig} className="h-full w-full p-4">
      <SlopeChart.Labels showNames="start" />
      <SlopeChart.Tooltip valueFormatter={(value) => `${value} mm`} />
      <SlopeChart.Lines />
    </SlopeChart>
  );
}
