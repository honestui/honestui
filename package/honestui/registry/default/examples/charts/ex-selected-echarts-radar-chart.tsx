"use client";

import { RadarChart, type ChartConfig } from "@/registry/default/charts/radar-chart";

// Scenario: Three coffee roasts, with one brought forward
const data = [
  { note: "Acidity", light: 8, medium: 6, dark: 3 },
  { note: "Body", light: 4, medium: 6, dark: 9 },
  { note: "Sweetness", light: 6, medium: 8, dark: 5 },
  { note: "Bitterness", light: 2, medium: 4, dark: 8 },
  { note: "Aroma", light: 8, medium: 7, dark: 6 },
];

const chartConfig = {
  light: { label: "Light roast", colors: { light: ["#d97706"], dark: ["#fbbf24"] } },
  medium: { label: "Medium roast", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
  dark: { label: "Dark roast", colors: { light: ["#7c3aed"], dark: ["#a78bfa"] } },
} satisfies ChartConfig;

export function ExampleSelectedRadarChart() {
  return (
    <RadarChart
      className="h-full w-full p-4"
      data={data}
      nameKey="note"
      config={chartConfig}
      max={10}
      defaultSelectedDataKey="medium" // [!code highlight]
    >
      <RadarChart.Grid />
      <RadarChart.Axis />
      <RadarChart.Legend isClickable verticalAlign="top" /> {/* [!code highlight] */}
      <RadarChart.Tooltip />
      <RadarChart.Radar dataKey="light" />
      <RadarChart.Radar dataKey="medium" />
      <RadarChart.Radar dataKey="dark" />
    </RadarChart>
  );
}
