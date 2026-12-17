"use client";

import { SlopeChart, type ChartConfig } from "@/registry/default/charts/slope-chart";

// Scenario: Plan adoption
const data = [
  { name: "Starter", start: 21, end: 32 },
  { name: "Plus", start: 46, end: 61 },
  { name: "Pro", start: 65, end: 79 },
  { name: "Team", start: 73, end: 87 },
];

const chartConfig = {
  start: { label: "January", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  end: { label: "July", colors: { light: ["#059669"], dark: ["#10b981"] } },
  line: { label: "Change", colors: { light: ["#059669"], dark: ["#10b981"] } },
} satisfies ChartConfig;

export function ScaleSlopeChart() {
  return (
    <SlopeChart
      data={data}
      config={chartConfig}
      min={0}
      max={100}
      changeFormatter={(value) => `${value} pp`}
      className="h-full w-full p-4"
    >
      <SlopeChart.Labels />
      <SlopeChart.Tooltip valueFormatter={(value) => `${value}%`} />
      <SlopeChart.Lines strokeWidth={2.5} />
    </SlopeChart>
  );
}
