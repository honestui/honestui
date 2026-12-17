"use client";

import { BoxPlot, type ChartConfig } from "@/registry/default/charts/box-plot";

// Scenario: Delivery times by depot
const data = [
  { name: "North", values: [18, 24, 26, 29, 30, 31, 32, 35, 37, 39, 40, 44, 47, 55, 73] },
  { name: "South", values: [16, 18, 19, 21, 22, 23, 24, 24, 26, 28, 29, 31, 37, 47] },
  { name: "East", values: [27, 31, 35, 38, 41, 44, 44, 46, 48, 49, 52, 55, 57, 61, 68] },
  { name: "West", values: [14, 16, 18, 22, 25, 26, 28, 29, 30, 31, 33, 36, 39, 43, 61] },
  { name: "Main", values: [19, 25, 28, 31, 32, 33, 35, 36, 38, 42, 45, 48, 53, 64] },
];

const chartConfig = {
  North: { label: "North", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  South: { label: "South", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  East: { label: "East", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  West: { label: "West", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  Main: { label: "Main", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
} satisfies ChartConfig;

export function ExampleBoxPlot() {
  return (
    <BoxPlot data={data} config={chartConfig} className="h-full w-full p-4">
      <BoxPlot.Grid />
      <BoxPlot.XAxis />
      <BoxPlot.YAxis tickFormatter={(value) => `${value} min`} />
      <BoxPlot.Tooltip valueFormatter={(value) => `${value} min`} />
      <BoxPlot.Boxes />
    </BoxPlot>
  );
}
