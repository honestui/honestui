"use client";

import { WaterfallChart, computeWaterfall, type ChartConfig } from "@/registry/default/charts/waterfall-chart";

// Scenario: A payslip in ink, from salary to the amount paid
const data = [
  { step: "Salary", amount: 5800, isTotal: true },
  { step: "Bonus", amount: 450 },
  { step: "Tax", amount: -1124 },
  { step: "Health", amount: -386 },
  { step: "Pension", amount: -313 },
  { step: "Paid", isTotal: true },
];

const chartConfig = {
  increase: { label: "Added", colors: { light: ["#a1a1aa"], dark: ["#a1a1aa"] } },
  decrease: { label: "Taken off", colors: { light: ["#e4e4e7"], dark: ["#3f3f46"] } },
  total: { label: "Total", colors: { light: ["#0a0a0a"], dark: ["#ffffff"] } },
} satisfies ChartConfig;

const usd = (value: number) => `$${Math.abs(value).toLocaleString("en-US")}`;
const steps = computeWaterfall(data, "step", "amount", "isTotal");
const PAID = steps[steps.length - 1].runningTotal;

export function PayslipWaterfallChart() {
  return (
    <div className="relative flex h-full w-full flex-col p-4">
      <WaterfallChart
        data={data}
        config={chartConfig}
        xDataKey="step"
        valueDataKey="amount"
        totalDataKey="isTotal"
        className="min-h-64 w-full flex-1"
      >
        <WaterfallChart.XAxis hideDots />
        <WaterfallChart.Tooltip valueFormatter={(value) => `${value < 0 ? "−" : ""}${usd(value)}`} />
        <WaterfallChart.Bars radius={6} width={0.82} connectors={false} />
      </WaterfallChart>
      <div className="pointer-events-none absolute inset-x-0 bottom-18 flex flex-col items-center gap-1">
        <span className="text-muted-foreground text-[10px] tracking-wide uppercase sm:text-xs">November pay</span>
        <span className="text-primary text-3xl leading-none font-semibold tracking-tight tabular-nums sm:text-6xl">{usd(PAID)}</span>
      </div>
    </div>
  );
}
