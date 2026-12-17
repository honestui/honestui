"use client";

import { SlopeChart, type ChartConfig } from "@/registry/default/charts/slope-chart";

// Scenario: Bundle size audit
const data = [
  { name: "App", start: 234, end: 151 },
  { name: "Editor", start: 186, end: 118 },
  { name: "Docs", start: 104, end: 114 },
  { name: "Search", start: 74, end: 46 },
];

const chartConfig = {
  start: { label: "v1", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  end: { label: "v2", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  increase: { label: "Larger", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
  decrease: { label: "Smaller", colors: { light: ["#059669"], dark: ["#10b981"] } },
} satisfies ChartConfig;

const saved = data.reduce((sum, row) => sum + row.start - row.end, 0);
export function AssetsSlopeChart() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-col gap-1">
        <span className="text-muted-foreground text-xs">Transfer saved</span>
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
            {saved} kB
          </span>
          <span className="text-muted-foreground text-xs">across {data.length} bundles</span>
        </div>
      </div>
      <SlopeChart data={data} config={chartConfig} className="min-h-48 w-full flex-1">
        <SlopeChart.Labels showNames="start" />
        <SlopeChart.Tooltip valueFormatter={(value) => `${value} kB`} />
        <SlopeChart.Lines colorBy="direction" strokeWidth={2.5} />
      </SlopeChart>
    </div>
  );
}
