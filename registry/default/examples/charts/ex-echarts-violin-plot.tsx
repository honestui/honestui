"use client";

import { ViolinPlot, type ChartConfig } from "@/registry/default/charts/violin-plot";

// Scenario: Session length by device
const data = [
  {
    name: "Phone",
    values: [1, 2, 2, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 6, 6, 6, 7, 7, 8, 9, 10, 11, 12, 14, 15, 16, 18, 22],
  },
  {
    name: "Tablet",
    values: [2, 3, 4, 6, 7, 8, 8, 9, 10, 10, 11, 11, 12, 12, 12, 13, 14, 16, 17, 18, 18, 19, 21, 23, 26, 30],
  },
  {
    name: "Laptop",
    values: [
      3, 4, 5, 6, 6, 7, 7, 8, 9, 10, 12, 15, 17, 18, 19, 19, 19, 20, 20, 20, 21, 22, 22, 23, 24, 25, 28, 30, 34,
    ],
  },
  {
    name: "Desktop",
    values: [
      5, 9, 11, 12, 13, 15, 16, 17, 18, 18, 19, 20, 21, 21, 22, 22, 22, 23, 23, 24, 25, 26, 27, 28, 29, 30, 32, 34,
      37, 41,
    ],
  },
];

const chartConfig = {
  Phone: { label: "Phone", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  Tablet: { label: "Tablet", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  Laptop: { label: "Laptop", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  Desktop: { label: "Desktop", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
} satisfies ChartConfig;

export function ExampleViolinPlot() {
  return (
    <ViolinPlot data={data} config={chartConfig} min={0} className="h-full w-full p-4">
      <ViolinPlot.Grid />
      <ViolinPlot.XAxis />
      <ViolinPlot.YAxis tickFormatter={(value) => `${value}m`} />
      <ViolinPlot.Tooltip valueFormatter={(value) => `${value} min`} />
      <ViolinPlot.Violins />
    </ViolinPlot>
  );
}
