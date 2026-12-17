"use client";

import { Histogram, type ChartConfig } from "@/registry/default/charts/histogram";

// Scenario: Basket value by price band
const data = [
  5, 9, 13, 14, 16, 17, 18, 19, 21, 22, 23, 24, 25, 26, 27, 27, 28, 29, 29, 31, 32, 32, 33, 35, 36, 37, 38, 38, 39,
  39, 40, 41, 43, 43, 44, 46, 47, 48, 49, 52, 53, 55, 56, 59, 62, 66, 68, 72, 76, 84, 97,
];

const chartConfig = {
  count: { label: "Baskets", colors: { light: ["#059669"], dark: ["#10b981"] } },
} satisfies ChartConfig;

export function PercentHistogram() {
  return (
    <Histogram data={data} config={chartConfig} mode="percent" binWidth={10} className="h-full w-full p-4">
      <Histogram.Grid />
      <Histogram.XAxis tickFormatter={(value) => `$${value}`} />
      <Histogram.YAxis />
      <Histogram.Tooltip />
      <Histogram.Bars />
    </Histogram>
  );
}
