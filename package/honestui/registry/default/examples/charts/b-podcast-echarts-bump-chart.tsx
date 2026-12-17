"use client";

import { BumpChart, type ChartConfig } from "@/registry/default/charts/bump-chart";

// Scenario: Chart debut
const data = [
  { period: "W1", show: null },
  { period: "W2", show: null },
  { period: "W3", show: 9 },
  { period: "W4", show: 6 },
  { period: "W5", show: 7 },
  { period: "W6", show: 4 },
  { period: "W7", show: 2 },
  { period: "W8", show: 3 },
];

const chartConfig = {
  show: { label: "Late Edition", colors: { light: ["#db2777"], dark: ["#ec4899"] } },
} satisfies ChartConfig;

const peak = Math.min(...data.flatMap((row) => (row.show === null ? [] : [row.show])));
export function PodcastBumpChart() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Late Edition</span>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
              #{data[data.length - 1].show}
            </span>
            <span className="text-muted-foreground text-xs">this week</span>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Peak #{peak}</span>
          <span className="text-muted-foreground text-xs">Top ten chart</span>
        </div>
      </div>
      <BumpChart
        data={data}
        config={chartConfig}
        xDataKey="period"
        maxRank={10}
        className="min-h-40 w-full flex-1"
      >
        <BumpChart.Grid />
        <BumpChart.XAxis />
        <BumpChart.YAxis />
        <BumpChart.Tooltip variant="frosted-glass" />
        <BumpChart.Line dataKey="show" dotSize={10} strokeWidth={2.5} hollow />
      </BumpChart>
      <div className="text-muted-foreground border-border border-t pt-3 text-xs leading-5">
        The show first made the top ten in week 3.
      </div>
    </div>
  );
}
