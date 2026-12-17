"use client";

import { Histogram, type ChartConfig } from "@/registry/default/charts/histogram";

// Scenario: Bicycle trip distance
const data = [
  0, 1, 1, 2, 3, 3, 4, 4, 4, 4, 4, 5, 5, 5, 6, 6, 6, 6, 7, 7, 8, 8, 8, 9, 9, 10, 11, 11, 12, 13, 14, 14, 16,
];

const chartConfig = {
  count: { label: "Trips", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
} satisfies ChartConfig;

export function BinsHistogram() {
  return (
    <Histogram data={data} config={chartConfig} binCount={8} className="h-full w-full p-4">
      <Histogram.Grid />
      <Histogram.XAxis tickFormatter={(value) => `${value} km`} />
      <Histogram.YAxis />
      <Histogram.Legend verticalAlign="top" align="right" />
      <Histogram.Tooltip />
      <Histogram.Bars radius={0} gap={0} />
    </Histogram>
  );
}
