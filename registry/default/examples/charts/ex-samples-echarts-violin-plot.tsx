"use client";

import { ViolinPlot, type ChartConfig } from "@/registry/default/charts/violin-plot";

// Scenario: Waits by shift
const data = [
  { name: "Early", values: [3, 4, 4, 5, 5, 6, 8, 10, 10, 11, 11, 12, 13, 14, 16] },
  { name: "Late", values: [2, 5, 6, 7, 7, 8, 9, 9, 10, 11, 12, 12, 14, 14, 15, 18, 21] },
  { name: "Night", values: [4, 5, 7, 8, 12, 13, 14, 14, 15, 15, 16, 17, 17, 18, 20, 22, 23] },
];

const chartConfig = {
  Early: { label: "Early", colors: { light: ["#d97706"], dark: ["#f59e0b"] } },
  Late: { label: "Late", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
  Night: { label: "Night", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
} satisfies ChartConfig;

export function SamplesViolinPlot() {
  return (
    <ViolinPlot data={data} config={chartConfig} className="h-full w-full p-4">
      <ViolinPlot.Grid />
      <ViolinPlot.XAxis />
      <ViolinPlot.YAxis tickFormatter={(value) => `${value} min`} />
      <ViolinPlot.Tooltip valueFormatter={(value) => `${value} min`} />
      <ViolinPlot.Violins showPoints showBox={false} />
    </ViolinPlot>
  );
}
