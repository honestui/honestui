"use client";

import { BoxPlot, type ChartConfig } from "@/registry/default/charts/box-plot";

// Scenario: Build times by runner
const data = [
  { name: "Linux", values: [12, 13, 15, 16, 16, 17, 18, 18, 19, 20, 21, 22, 24, 41, 49] },
  { name: "macOS", values: [25, 27, 29, 30, 32, 32, 33, 34, 35, 35, 36, 39, 40, 58] },
  { name: "Windows", values: [17, 22, 23, 25, 26, 27, 27, 29, 30, 31, 31, 33, 46, 53] },
];

const chartConfig = {
  Linux: { label: "Linux", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
  macOS: { label: "macOS", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
  Windows: { label: "Windows", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
} satisfies ChartConfig;

export function OutliersBoxPlot() {
  return (
    <BoxPlot data={data} config={chartConfig} className="h-full w-full p-4">
      <BoxPlot.Grid />
      <BoxPlot.XAxis />
      <BoxPlot.YAxis tickFormatter={(value) => `${value} s`} />
      <BoxPlot.Tooltip valueFormatter={(value) => `${value} s`} />
      <BoxPlot.Boxes width={0.35} showOutliers />
    </BoxPlot>
  );
}
