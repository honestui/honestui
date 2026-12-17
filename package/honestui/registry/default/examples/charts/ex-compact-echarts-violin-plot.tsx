"use client";

import { ViolinPlot, type ChartConfig } from "@/registry/default/charts/violin-plot";

// Scenario: Coffee orders by weekday
const data = [
  { name: "Mon", values: [1, 1, 2, 2, 2, 2, 3, 3, 3, 4, 5, 5, 6] },
  { name: "Tue", values: [1, 1, 1, 1, 2, 2, 2, 3, 3, 4, 5] },
  { name: "Wed", values: [1, 2, 2, 3, 3, 3, 3, 3, 4, 4, 4, 5, 6, 7] },
  { name: "Thu", values: [1, 1, 2, 3, 3, 4, 4, 5, 5, 5, 6] },
  { name: "Fri", values: [1, 2, 3, 3, 4, 4, 4, 5, 6, 6, 7, 9] },
  { name: "Sat", values: [2, 3, 3, 4, 4, 5, 5, 5, 6, 6, 6, 7, 8, 9] },
  { name: "Sun", values: [1, 2, 2, 2, 3, 4, 4, 4, 5, 5, 6, 7] },
];

const chartConfig = {
  Mon: { label: "Mon", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  Tue: { label: "Tue", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  Wed: { label: "Wed", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  Thu: { label: "Thu", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  Fri: { label: "Fri", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  Sat: { label: "Sat", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  Sun: { label: "Sun", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
} satisfies ChartConfig;

export function CompactViolinPlot() {
  return (
    <ViolinPlot data={data} config={chartConfig} min={0} className="h-full w-full p-4">
      <ViolinPlot.Grid />
      <ViolinPlot.XAxis />
      <ViolinPlot.YAxis tickFormatter={(value) => `$${value}`} />
      <ViolinPlot.Tooltip valueFormatter={(value) => `$${value}`} />
      <ViolinPlot.Violins width={0.62} />
    </ViolinPlot>
  );
}
