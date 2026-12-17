"use client";

import { Histogram, type ChartConfig } from "@/registry/default/charts/histogram";

// Scenario: Order packing times
const data = [
  2, 4, 5, 6, 7, 8, 8, 9, 11, 11, 11, 12, 12, 12, 13, 13, 14, 14, 14, 14, 15, 15, 15, 16, 16, 16, 16, 17, 17, 17,
  17, 17, 18, 18, 18, 18, 19, 19, 19, 19, 19, 20, 20, 20, 21, 21, 21, 21, 22, 22, 22, 23, 23, 23, 23, 24, 24, 24,
  25, 25, 26, 26, 27, 27, 28, 28, 28, 29, 29, 30, 31, 32, 32, 33, 34, 34, 35, 36, 38, 39, 41, 43, 44, 46, 51,
];

const chartConfig = {
  count: { label: "Orders", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
} satisfies ChartConfig;

export function ExampleHistogram() {
  return (
    <Histogram data={data} config={chartConfig} binWidth={5} className="h-full w-full p-4">
      <Histogram.Grid />
      <Histogram.XAxis tickFormatter={(value) => `${value} min`} />
      <Histogram.YAxis />
      <Histogram.Legend />
      <Histogram.Tooltip />
      <Histogram.Bars />
    </Histogram>
  );
}
