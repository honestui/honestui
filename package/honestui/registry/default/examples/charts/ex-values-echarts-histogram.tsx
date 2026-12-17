"use client";

import { Histogram, type ChartConfig } from "@/registry/default/charts/histogram";

// Scenario: Class scores
const data = [
  43, 48, 53, 55, 58, 59, 61, 63, 63, 64, 67, 68, 69, 69, 71, 71, 72, 74, 74, 75, 75, 77, 77, 78, 78, 79, 79, 80,
  82, 82, 83, 84, 86, 87, 88, 88, 89, 91, 94, 96, 99,
];

const chartConfig = {
  count: { label: "Students", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
} satisfies ChartConfig;

export function ValuesHistogram() {
  return (
    <Histogram data={data} config={chartConfig} binWidth={10} className="h-full w-full p-4">
      <Histogram.XAxis />
      <Histogram.Tooltip variant="frosted-glass" />
      <Histogram.Bars showValues radius={4} />
    </Histogram>
  );
}
