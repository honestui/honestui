"use client";

import { Histogram, type ChartConfig } from "@/registry/default/charts/histogram";

// Scenario: Forecast error in degrees
const data = [
  -4.2, -3.4, -2.9, -2.1, -1.9, -1.8, -1.8, -1.2, -1.1, -1.05, -0.9, -0.85, -0.7, -0.6, -0.55, -0.3, -0.2, -0.1,
  -0.05, 0, 0.1, 0.1, 0.2, 0.3, 0.4, 0.4, 0.5, 0.55, 0.8, 0.9, 1, 1.2, 1.3, 1.4, 1.6, 1.7, 2, 2.2, 2.7, 3.6, 4.2,
];

const chartConfig = {
  count: { label: "Days", colors: { light: ["#0284c7"], dark: ["#38bdf8"] } },
} satisfies ChartConfig;

export function NegativeHistogram() {
  return (
    <Histogram data={data} config={chartConfig} binWidth={1} className="h-full w-full p-4">
      <Histogram.Grid />
      <Histogram.XAxis tickFormatter={(value) => `${value}°`} />
      <Histogram.YAxis />
      <Histogram.Legend />
      <Histogram.Tooltip />
      <Histogram.Bars variant="soft" gap={2} />
    </Histogram>
  );
}
