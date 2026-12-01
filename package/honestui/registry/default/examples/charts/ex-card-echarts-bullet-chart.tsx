"use client";

import { BulletChart, type ChartConfig } from "@/registry/default/charts/bullet-chart";

// Scenario: A weekly store review card with the result written beside the chart
const data = [
  { store: "Harbor St", sales: 48, plan: 44, ranges: [30, 40, 60] },
  { store: "Old Town", sales: 37, plan: 42, ranges: [30, 40, 60] },
  { store: "Station", sales: 52, plan: 50, ranges: [30, 40, 60] },
];

const chartConfig = {
  sales: { label: "Sales", colors: { light: ["#2563eb"], dark: ["#60a5fa"] } },
  plan: { label: "Plan", colors: { light: ["#0a0a0a"], dark: ["#fafafa"] } },
} satisfies ChartConfig;

export function ExampleCardBulletChart() {
  return (
    <div className="bg-background grid w-full max-w-lg gap-3 rounded-lg border p-4 text-xs">
      <div className="grid gap-1">
        <span className="text-foreground text-sm font-medium">Store sales this week</span>
        <span className="text-muted-foreground">Two of three stores beat plan. The line on each bar is the plan.</span>
      </div>
      <div className="grid grid-cols-[1fr_3.5rem] items-stretch gap-3">
        <BulletChart
          data={data}
          config={chartConfig}
          labelDataKey="store"
          valueDataKey="sales"
          targetDataKey="plan"
          rangesDataKey="ranges"
          rangeLabels={["Low", "Typical", "High"]}
          labelWidth={84}
          className="h-36 w-full"
        >
          <BulletChart.Tooltip valueFormatter={(value) => `$${value}k`} />
          <BulletChart.Ranges />
          <BulletChart.Measure />
          <BulletChart.Target />
        </BulletChart>
        <ul className="grid grid-rows-3 py-2 text-right font-mono tabular-nums">
          {data.map((row) => (
            <li key={row.store} className="flex items-center justify-end">
              {row.sales >= row.plan ? "+" : "−"}${Math.abs(row.sales - row.plan)}k
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
