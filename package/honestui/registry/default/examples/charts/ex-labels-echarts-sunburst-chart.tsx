"use client";

import { SunburstChart, type ChartConfig } from "@/registry/default/charts/sunburst-chart";

// Scenario: Training hours
const data = [
  {
    name: "design",
    children: [
      { name: "Type", value: 28 },
      { name: "Color", value: 20 },
      { name: "Grid", value: 16 },
    ],
  },
  {
    name: "code",
    children: [
      { name: "HTML", value: 20 },
      { name: "CSS", value: 26 },
      { name: "JS", value: 24 },
    ],
  },
  {
    name: "tools",
    children: [
      { name: "Git", value: 16 },
      { name: "CLI", value: 10 },
    ],
  },
];

const chartConfig = {
  design: { label: "Design", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
  code: { label: "Code", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  tools: { label: "Tools", colors: { light: ["#059669"], dark: ["#10b981"] } },
} satisfies ChartConfig;

export function LabelsSunburstChart() {
  return (
    <SunburstChart data={data} config={chartConfig} className="h-full w-full p-4">
      <SunburstChart.Labels minAngle={20} />
      <SunburstChart.Tooltip valueFormatter={(value) => `${value} h`} />
      <SunburstChart.Rings innerRadius={8} gap={2} />
    </SunburstChart>
  );
}
