"use client";

import { WaterfallChart, type ChartConfig } from "@/registry/default/charts/waterfall-chart";

// Scenario: A new shop's balance, falling below zero before it recovers
const data = [
  { step: "Savings", amount: 12, isTotal: true },
  { step: "Fit-out", amount: -18 },
  { step: "Stock", amount: -9 },
  { step: "Launch sales", amount: 16 },
  { step: "Holiday sales", amount: 21 },
  { step: "Wages", amount: -8 },
  { step: "Year end", isTotal: true },
];

const chartConfig = {
  increase: { label: "Money in", colors: { light: ["#0369a1"], dark: ["#38bdf8"] } },
  decrease: { label: "Money out", colors: { light: ["#c2410c"], dark: ["#fb923c"] } },
  total: { label: "Balance", colors: { light: ["#334155"], dark: ["#cbd5e1"] } },
} satisfies ChartConfig;

const usd = (value: number) => `${value < 0 ? "−" : ""}$${Math.abs(value)}k`;

export function ExampleNegativeWaterfallChart() {
  return (
    <WaterfallChart
      data={data}
      config={chartConfig}
      xDataKey="step"
      valueDataKey="amount"
      totalDataKey="isTotal"
      className="h-full w-full p-4"
    >
      <WaterfallChart.Grid />
      <WaterfallChart.XAxis />
      <WaterfallChart.YAxis tickFormatter={usd} />
      <WaterfallChart.Legend align="left" variant="circle" />
      <WaterfallChart.Tooltip valueFormatter={usd} />
      <WaterfallChart.ReferenceLine y={0} strokeVariant="solid" />
      <WaterfallChart.Bars connectors={false} /> {/* [!code highlight] */}
    </WaterfallChart>
  );
}
