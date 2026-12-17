"use client";

import { Histogram, type ChartConfig } from "@/registry/default/charts/histogram";

// Scenario: Packing line quality
const data = [
  491, 493, 494, 495, 495, 496, 496, 496, 497, 497, 498, 498, 498, 498, 498, 499, 499, 499, 499, 499, 499, 500,
  500, 500, 500, 500, 500, 500, 500, 501, 501, 501, 501, 501, 501, 502, 502, 502, 502, 503, 503, 503, 504, 504,
  505, 506, 507, 508, 509,
];

const chartConfig = {
  count: { label: "Bags", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
} satisfies ChartConfig;

const outside = data.filter((weight) => Math.abs(weight - 500) > 5).length;
export function WeightsHistogram() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Fill weight</span>
        <span className="text-muted-foreground text-xs">Target 500 ± 5 g</span>
      </div>
      <Histogram data={data} config={chartConfig} binWidth={2} className="min-h-44 w-full flex-1">
        <Histogram.XAxis tickFormatter={(value) => `${value} g`} />
        <Histogram.Tooltip />
        <Histogram.Bars variant="soft" showValues gap={3} />
      </Histogram>
      <div className="text-muted-foreground border-border border-t pt-3 text-xs leading-5">
        <span className="text-primary font-medium">
          {outside} of {data.length} bags
        </span>{" "}
        fall outside 495–505 g.
      </div>
    </div>
  );
}
