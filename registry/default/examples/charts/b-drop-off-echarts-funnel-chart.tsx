"use client";

import { FunnelChart, type ChartConfig } from "@/registry/default/charts/funnel-chart";

// Scenario: Conversion drop-off analysis
const data = [
  { stage: "Visit", users: 8000 },
  { stage: "Start", users: 6420 },
  { stage: "Verify", users: 3860 },
  { stage: "Invite", users: 3210 },
  { stage: "Paid", users: 2480 },
];

const chartConfig = {
  users: { label: "People", colors: { light: ["#4f46e5"], dark: ["#818cf8"] } },
} satisfies ChartConfig;

const overall = (data[data.length - 1].users / data[0].users) * 100;
const losses = data.slice(1).map((row, i) => ({ stage: row.stage, lost: data[i].users - row.users }));
const worst = losses.reduce((a, b) => (a.lost > b.lost ? a : b));
export function DropOffFunnelChart() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Overall conversion</span>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
              {overall.toFixed(1)}%
            </span>
          </div>
        </div>
        <div className="text-end">
          <div className="text-muted-foreground text-xs">Largest drop</div>
          <div className="text-primary text-sm font-medium tabular-nums">
            {worst.stage} · −{worst.lost.toLocaleString()}
          </div>
        </div>
      </div>
      <FunnelChart
        data={data}
        config={chartConfig}
        nameKey="stage"
        dataKey="users"
        calculateFrom="previous"
        className="min-h-56 w-full flex-1"
      >
        <FunnelChart.Axis />
        <FunnelChart.Labels />
        <FunnelChart.Tooltip />
        <FunnelChart.Funnel showDropOff dropOffLabels radius={4} />
      </FunnelChart>
    </div>
  );
}
