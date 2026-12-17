"use client";

import { ViolinPlot, type ChartConfig } from "@/registry/default/charts/violin-plot";

// Scenario: Recording levels
const data = [
  {
    name: "Take 1",
    values: [-28, -25, -23, -22, -20, -19, -18, -18, -17, -16, -16, -16, -15, -14, -13, -12, -11, -9],
  },
  {
    name: "Take 2",
    values: [
      -24, -22, -20, -18, -16, -16, -14, -12, -12, -12, -12, -11, -11, -11, -10, -10, -9, -9, -8, -7, -6, -4,
    ],
  },
  { name: "Take 3", values: [-23, -21, -19, -17, -16, -15, -15, -15, -14, -13, -12, -11, -11, -10, -8, -7] },
];

const chartConfig = {
  "Take 1": { label: "Take 1", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
  "Take 2": { label: "Take 2", colors: { light: ["#db2777"], dark: ["#ec4899"] } },
  "Take 3": { label: "Take 3", colors: { light: ["#4f46e5"], dark: ["#818cf8"] } },
} satisfies ChartConfig;

export function ShapeViolinPlot() {
  return (
    <ViolinPlot data={data} config={chartConfig} className="h-full w-full p-4">
      <ViolinPlot.Grid />
      <ViolinPlot.XAxis />
      <ViolinPlot.YAxis tickFormatter={(value) => `${value} dB`} />
      <ViolinPlot.Tooltip valueFormatter={(value) => `${value} dB`} />
      <ViolinPlot.Violins showBox={false} width={0.88} />
    </ViolinPlot>
  );
}
