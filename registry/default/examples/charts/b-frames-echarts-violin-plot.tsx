"use client";

import { ViolinPlot, type ChartConfig } from "@/registry/default/charts/violin-plot";

// Scenario: Frame timing
const data = [
  { name: "Canvas", values: [7, 8, 8, 9, 9, 10, 10, 10, 11, 11, 12, 12, 13, 14, 15, 17, 18, 21] },
  { name: "SVG", values: [10, 11, 12, 12, 13, 14, 14, 15, 15, 16, 17, 17, 18, 19, 20, 24, 25, 29] },
  { name: "WebGL", values: [3, 4, 4, 5, 5, 5, 6, 6, 7, 7, 7, 8, 8, 8, 9, 10, 11, 13] },
];

const chartConfig = {
  Canvas: { label: "Canvas", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  SVG: { label: "SVG", colors: { light: ["#db2777"], dark: ["#ec4899"] } },
  WebGL: { label: "WebGL", colors: { light: ["#059669"], dark: ["#10b981"] } },
} satisfies ChartConfig;

const frames = data.flatMap((group) => group.values);
const misses = frames.filter((ms) => ms > 16.7).length;
export function FramesViolinPlot() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Frame time</span>
        <span className="text-muted-foreground text-xs">60 fps target</span>
      </div>
      <ViolinPlot data={data} config={chartConfig} min={0} className="min-h-44 w-full flex-1">
        <ViolinPlot.Grid />
        <ViolinPlot.XAxis />
        <ViolinPlot.YAxis tickFormatter={(value) => `${value} ms`} />
        <ViolinPlot.Tooltip valueFormatter={(value) => `${value} ms`} />
        <ViolinPlot.Violins showPoints showBox={false} />
      </ViolinPlot>
      <div className="text-muted-foreground border-border border-t pt-3 text-xs leading-5">
        <span className="text-primary font-medium">
          {misses} of {frames.length} frames
        </span>{" "}
        took more than 16.7 ms.
      </div>
    </div>
  );
}
