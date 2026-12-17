"use client";

import { BoxPlot, type ChartConfig } from "@/registry/default/charts/box-plot";

// Scenario: Part lengths by batch
const data = [
  { name: "A", values: [46, 47, 48, 49, 50, 51, 52, 53, 55] },
  { name: "B", values: [44, 45, 46, 47, 48, 49, 49, 50, 52] },
  { name: "C", values: [48, 49, 50, 51, 51, 52, 53, 54, 56] },
  { name: "D", values: [45, 47, 48, 48, 50, 51, 51, 52, 53] },
];

const chartConfig = {
  A: { label: "A", colors: { light: ["#18181b"], dark: ["#fafafa"] } },
  B: { label: "B", colors: { light: ["#18181b"], dark: ["#fafafa"] } },
  C: { label: "C", colors: { light: ["#18181b"], dark: ["#fafafa"] } },
  D: { label: "D", colors: { light: ["#18181b"], dark: ["#fafafa"] } },
} satisfies ChartConfig;

export function OutlineBoxPlot() {
  return (
    <BoxPlot data={data} config={chartConfig} className="h-full w-full p-4">
      <BoxPlot.Grid />
      <BoxPlot.XAxis />
      <BoxPlot.YAxis tickFormatter={(value) => `${value} mm`} />
      <BoxPlot.Tooltip valueFormatter={(value) => `${value} mm`} />
      <BoxPlot.Boxes variant="outline" radius={0} width={0.38} />
    </BoxPlot>
  );
}
