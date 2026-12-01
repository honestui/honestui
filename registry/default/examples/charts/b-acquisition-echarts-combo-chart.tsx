"use client";

import { ComboChart, type ChartConfig } from "@/registry/default/charts/combo-chart";

// Scenario: Ad spending and the cost of each new customer
const data = [
  { month: "Dec", spend: 18.4, customers: 412 },
  { month: "Jan", spend: 20.1, customers: 438 },
  { month: "Feb", spend: 19.6, customers: 455 },
  { month: "Mar", spend: 23.8, customers: 561 },
  { month: "Apr", spend: 26.2, customers: 640 },
  { month: "May", spend: 28.9, customers: 672 },
  { month: "Jun", spend: 31.4, customers: 662 },
  { month: "Jul", spend: 34.7, customers: 647 },
  { month: "Aug", spend: 36.8, customers: 629 },
  { month: "Sep", spend: 33.2, customers: 651 },
  { month: "Oct", spend: 30.5, customers: 668 },
  { month: "Nov", spend: 29.1, customers: 685 },
].map((row) => ({ ...row, cost: Math.round((row.spend * 1000) / row.customers) }));

const chartConfig = {
  spend: { label: "Ad spend", colors: { light: ["#a1a1aa"], dark: ["#71717a"] } },
  cost: { label: "Cost per customer", colors: { light: ["#f97316", "#ec4899"], dark: ["#fb923c", "#f472b6"] } },
} satisfies ChartConfig;

const LATEST = data[data.length - 1];

export function AcquisitionComboChart() {
  return (
    <div className="flex h-full w-full flex-col p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Cost per customer</span>
          <div className="flex items-baseline gap-2">
            <span className="text-primary text-2xl font-semibold tracking-tight sm:text-3xl">${LATEST.cost}</span>
            <span className="text-sm font-medium text-emerald-600 dark:text-emerald-500">
              −${Math.max(...data.map(({ cost }) => cost)) - LATEST.cost} since August
            </span>
          </div>
        </div>
        <div className="text-muted-foreground flex flex-col items-end gap-1.5 pt-1 text-xs">
          <span className="flex items-center gap-2">
            <span aria-hidden className="h-0.5 w-4.5 bg-linear-to-r from-orange-500 to-pink-500" />
            Cost
          </span>
          <span className="flex items-center gap-2">
            <span
              aria-hidden
              className="size-3 bg-[repeating-linear-gradient(-45deg,#a1a1aa_0_1px,transparent_1px_4px)]"
            />
            Spend
          </span>
        </div>
      </div>
      <ComboChart data={data} config={chartConfig} xDataKey="month" className="mt-4 min-h-44 w-full flex-1" barRadius={3}>
        <ComboChart.XAxis hideDots />
        <ComboChart.YAxis yAxisId="left" min={0} max={64} hideDots tickFormatter={() => ""} />
        <ComboChart.YAxis yAxisId="right" min={0} max={64} hideDots tickFormatter={() => ""} />
        <ComboChart.Tooltip
          variant="frosted-glass"
          valueFormatter={(value, key) => (key === "spend" ? `$${value}k` : `$${value}`)}
        />
        <ComboChart.Bar dataKey="spend" variant="hatched" />
        <ComboChart.Line dataKey="cost" yAxisId="right" strokeWidth={2.5}>
          <ComboChart.ActiveDot variant="ping" />
        </ComboChart.Line>
      </ComboChart>
    </div>
  );
}
