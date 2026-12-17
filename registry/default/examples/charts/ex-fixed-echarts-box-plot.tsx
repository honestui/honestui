"use client";

import { BoxPlot, type ChartConfig } from "@/registry/default/charts/box-plot";

// Scenario: Satisfaction scores by quarter
const data = [
  { name: "Q1", values: [1, 3, 4, 4, 5, 5, 6, 6, 6, 7, 7, 8, 9] },
  { name: "Q2", values: [3, 4, 5, 5, 5, 6, 6, 7, 7, 7, 8, 9] },
  { name: "Q3", values: [3, 5, 5, 6, 6, 7, 7, 8, 8, 8, 9, 10] },
  { name: "Q4", values: [4, 5, 6, 7, 7, 8, 8, 8, 9, 9, 9, 10] },
];

const chartConfig = {
  Q1: { label: "Q1", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  Q2: { label: "Q2", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  Q3: { label: "Q3", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  Q4: { label: "Q4", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
} satisfies ChartConfig;

export function FixedBoxPlot() {
  return (
    <BoxPlot data={data} config={chartConfig} min={0} max={10} className="h-full w-full p-4">
      <BoxPlot.Grid />
      <BoxPlot.XAxis />
      <BoxPlot.YAxis />
      <BoxPlot.Tooltip position="fixed" />
      <BoxPlot.Boxes />
    </BoxPlot>
  );
}
