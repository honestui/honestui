"use client";

import { SankeyChart, type ChartConfig } from "@/registry/default/charts/sankey-chart";

// Scenario: A quarter's revenue on its way to profit, with only the profit in ink
const flows = [
  { from: "Subscriptions", to: "Revenue", amount: 64 },
  { from: "Services", to: "Revenue", amount: 30 },
  { from: "Revenue", to: "Gross", amount: 66 },
  { from: "Revenue", to: "Cost of sales", amount: 28 },
  { from: "Gross", to: "Profit", amount: 18 },
  { from: "Gross", to: "R&D", amount: 24 },
  { from: "Gross", to: "Operations", amount: 24 },
];

const ink = { light: ["#18181b"], dark: ["#fafafa"] };
const gray = { light: ["#a1a1aa"], dark: ["#71717a"] };
const pale = { light: ["#d4d4d8"], dark: ["#3f3f46"] };

const chartConfig = {
  Subscriptions: { label: "Subscriptions", colors: gray },
  Services: { label: "Services", colors: gray },
  Revenue: { label: "Revenue", colors: ink },
  Gross: { label: "Gross", colors: ink },
  Profit: { label: "Profit", colors: ink },
  "R&D": { label: "R&D", colors: pale },
  Operations: { label: "Operations", colors: pale },
  "Cost of sales": { label: "Cost of sales", colors: pale },
} satisfies ChartConfig;

const usd = (value: number) => `$${value}M`;

const STATS = [
  { label: "Revenue", amount: 94 },
  { label: "Gross profit", amount: 66 },
  { label: "Profit", amount: 18 },
];

export function IncomeSankeyChart() {
  return (
    <div className="flex h-full w-full flex-col p-4">
      <SankeyChart
        data={flows}
        config={chartConfig}
        sourceKey="from"
        targetKey="to"
        valueKey="amount"
        nodes={Object.keys(chartConfig)}
        className="min-h-56 w-full flex-1"
      >
        <SankeyChart.Labels />
        <SankeyChart.Tooltip valueFormatter={usd} />
        <SankeyChart.Links color="target" opacity={0.16} />
        <SankeyChart.Nodes width={3} gap={16} radius={0} />
      </SankeyChart>
      <dl className="mt-5 grid grid-cols-3">
        {STATS.map(({ label, amount }) => (
          <div key={label} className="border-border flex flex-col gap-1 border-l px-3 first:border-l-0 first:pl-2.5 sm:px-5">
            <dt className="text-muted-foreground text-xs">{label}</dt>
            <dd className="text-primary text-xl leading-none font-semibold tracking-tight tabular-nums sm:text-3xl">
              {usd(amount)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
