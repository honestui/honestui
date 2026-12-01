"use client";

import { WaterfallChart, type ChartConfig } from "@/registry/default/charts/waterfall-chart";

// Scenario: How a page's load time fell, one change at a time
const data = [
  { step: "Jul", ms: 1840, isTotal: true },
  { step: "JPGs", ms: -410 },
  { step: "Split", ms: -265 },
  { step: "Edge", ms: -180 },
  { step: "Chat", ms: 95 },
  { step: "Font", ms: -120 },
  { step: "Nov", isTotal: true },
];
const AFTER = data.reduce((sum, { ms }) => sum + (ms ?? 0), 0);

const chartConfig = {
  increase: { label: "Slower", colors: { light: ["#E43861"], dark: ["#E43861"] } },
  decrease: { label: "Faster", colors: { light: ["#06b6d4"], dark: ["#22d3ee"] } },
  total: { label: "Load time", colors: { light: ["#a1a1aa"], dark: ["#71717a"] } },
} satisfies ChartConfig;

const seconds = (ms = 0) => `${(ms / 1000).toFixed(2)} s`;

export function LatencyWaterfallChart() {
  return (
    <div className="flex h-full w-full flex-col p-4">
      <div className="flex items-baseline gap-3 text-2xl whitespace-nowrap tracking-tight tabular-nums sm:text-4xl">
        <s className="text-muted-foreground/60 font-light decoration-1">
          <span className="sr-only">Was </span>
          {seconds(data[0].ms)}
        </s>
        <span className="text-primary font-semibold">
          <span className="sr-only">Now </span>
          {seconds(AFTER)}
        </span>
        <span className="text-muted-foreground ml-auto text-xs tracking-normal">July to November</span>
      </div>
      <WaterfallChart
        data={data}
        config={chartConfig}
        xDataKey="step"
        valueDataKey="ms"
        totalDataKey="isTotal"
        className="mt-4 min-h-44 w-full flex-1"
      >
        <WaterfallChart.XAxis hideDots />
        <WaterfallChart.Tooltip valueFormatter={(value) => `${value} ms`} />
        <WaterfallChart.Bars radius={0} width={0.1} />
      </WaterfallChart>
    </div>
  );
}
