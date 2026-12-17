"use client";

import { ComboChart, type ChartConfig } from "@/registry/default/charts/combo-chart";

// Scenario: Revenue vs. target
const data = [
  { month: "Jan", revenue: 64, target: 70 },
  { month: "Feb", revenue: 72, target: 74 },
  { month: "Mar", revenue: 83, target: 76 },
  { month: "Apr", revenue: 79, target: 80 },
  { month: "May", revenue: 95, target: 85 },
  { month: "Jun", revenue: 108, target: 90 },
];

const chartConfig = {
  revenue: { label: "Revenue", colors: { light: ["#059669"], dark: ["#10b981"] } },
  target: { label: "Target", colors: { light: ["#18181b"], dark: ["#fafafa"] } },
} satisfies ChartConfig;

const revenue = data.reduce((sum, row) => sum + row.revenue, 0);
const target = data.reduce((sum, row) => sum + row.target, 0);
const gap = revenue - target;
export function TargetComboChart() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">First-half revenue</span>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
              ${revenue}k
            </span>
          </div>
        </div>
        <div className="text-end">
          <p className="text-muted-foreground text-xs">Vs. target</p>
          <span className="text-primary text-lg font-semibold tracking-tight tabular-nums sm:text-xl">
            {gap >= 0 ? "+" : "−"}${Math.abs(gap)}k
          </span>
        </div>
      </div>
      <ComboChart data={data} config={chartConfig} xDataKey="month" className="min-h-48 w-full flex-1">
        <ComboChart.Grid />
        <ComboChart.XAxis />
        <ComboChart.YAxis yAxisId="left" min={0} tickFormatter={(value) => `$${value}k`} />
        <ComboChart.Legend />
        <ComboChart.Tooltip valueFormatter={(value) => `$${value}k`} />
        <ComboChart.Bar dataKey="revenue" />
        <ComboChart.Line dataKey="target" yAxisId="left" strokeVariant="dashed" strokeWidth={2} />
      </ComboChart>
    </div>
  );
}
