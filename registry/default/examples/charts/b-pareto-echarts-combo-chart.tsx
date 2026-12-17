"use client";

import { ComboChart, type ChartConfig } from "@/registry/default/charts/combo-chart";

// Scenario: Pareto analysis
const tickets = [
  { reason: "App", count: 184 },
  { reason: "Web", count: 56 },
  { reason: "Pay", count: 92 },
  { reason: "Mail", count: 46 },
  { reason: "API", count: 22 },
];
const total = tickets.reduce((sum, row) => sum + row.count, 0);
const sorted = [...tickets].sort((a, b) => b.count - a.count);
let running = 0;
const data = sorted.map((row) => {
  running += row.count;
  return { ...row, share: (running / total) * 100 };
});
const cutoff = data.findIndex((row) => row.share >= 80);

const chartConfig = {
  count: { label: "Tickets", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  share: { label: "Cumulative", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
} satisfies ChartConfig;

export function ParetoComboChart() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-col gap-1">
        <span className="text-muted-foreground text-xs">Support tickets</span>
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
            {total}
          </span>
          <span className="text-muted-foreground text-xs">
            Top {cutoff + 1} reasons account for {data[cutoff].share.toFixed(0)}%
          </span>
        </div>
      </div>
      <ComboChart data={data} config={chartConfig} xDataKey="reason" className="min-h-52 w-full flex-1">
        <ComboChart.Grid />
        <ComboChart.XAxis />
        <ComboChart.YAxis yAxisId="left" min={0} max={total} />
        <ComboChart.YAxis yAxisId="right" min={0} max={100} tickFormatter={(value) => `${value}%`} />
        <ComboChart.Legend />
        <ComboChart.Tooltip
          valueFormatter={(value, key) => (key === "share" ? `${value.toFixed(1)}%` : value.toLocaleString())}
        />
        <ComboChart.Bar dataKey="count" />
        <ComboChart.Line dataKey="share" yAxisId="right" strokeWidth={2}>
          <ComboChart.Dot variant="border" />
        </ComboChart.Line>
      </ComboChart>
    </div>
  );
}
