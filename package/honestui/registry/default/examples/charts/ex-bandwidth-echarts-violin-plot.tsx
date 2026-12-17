"use client";

import { ViolinPlot, type ChartConfig } from "@/registry/default/charts/violin-plot";

// Scenario: Trip times by route
const data = [
  {
    name: "Route A",
    values: [6, 7, 7, 8, 8, 8, 8, 9, 9, 9, 10, 10, 11, 15, 16, 16, 17, 17, 17, 18, 18, 18, 19, 19, 20],
  },
  { name: "Route B", values: [7, 8, 9, 10, 10, 10, 11, 11, 11, 12, 12, 12, 12, 12, 12, 13, 14, 14, 15, 16, 19] },
  {
    name: "Route C",
    values: [9, 10, 11, 12, 13, 13, 14, 15, 15, 16, 16, 16, 17, 17, 17, 17, 18, 18, 19, 19, 20, 22],
  },
];

const chartConfig = {
  "Route A": { label: "Route A", colors: { light: ["#059669"], dark: ["#10b981"] } },
  "Route B": { label: "Route B", colors: { light: ["#059669"], dark: ["#10b981"] } },
  "Route C": { label: "Route C", colors: { light: ["#059669"], dark: ["#10b981"] } },
} satisfies ChartConfig;

export function BandwidthViolinPlot() {
  return (
    <ViolinPlot data={data} config={chartConfig} className="h-full w-full p-4">
      <ViolinPlot.Grid />
      <ViolinPlot.XAxis />
      <ViolinPlot.YAxis tickFormatter={(value) => `${value} min`} />
      <ViolinPlot.Tooltip valueFormatter={(value) => `${value} min`} />
      <ViolinPlot.Violins bandwidth={1} />
    </ViolinPlot>
  );
}
