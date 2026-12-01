"use client";

import { CandlestickChart, type ChartConfig } from "@/registry/default/charts/candlestick-chart";

// Scenario: A watchlist card for one trading day, in half-hour periods
const data = [
  { time: "09:30", open: 214.2, high: 215.4, low: 213.8, close: 215.1 },
  { time: "10:00", open: 215.1, high: 216.0, low: 214.6, close: 215.8 },
  { time: "10:30", open: 215.8, high: 216.1, low: 214.9, close: 215.0 },
  { time: "11:00", open: 215.0, high: 215.2, low: 213.6, close: 213.9 },
  { time: "11:30", open: 213.9, high: 214.8, low: 213.5, close: 214.6 },
  { time: "12:00", open: 214.6, high: 215.9, low: 214.4, close: 215.7 },
  { time: "12:30", open: 215.7, high: 217.0, low: 215.5, close: 216.8 },
  { time: "13:00", open: 216.8, high: 217.2, low: 216.1, close: 216.3 },
  { time: "13:30", open: 216.3, high: 217.4, low: 216.2, close: 217.1 },
  { time: "14:00", open: 217.1, high: 218.0, low: 216.9, close: 217.8 },
  { time: "14:30", open: 217.8, high: 218.1, low: 217.0, close: 217.2 },
  { time: "15:00", open: 217.2, high: 218.6, low: 217.1, close: 218.4 },
];

const chartConfig = {
  up: { label: "Up", colors: { light: ["#16a34a"], dark: ["#22c55e"] } },
  down: { label: "Down", colors: { light: ["#dc2626"], dark: ["#ef4444"] } },
} satisfies ChartConfig;

const usd = (value: number) => `$${value.toFixed(2)}`;

export function ExampleCardCandlestickChart() {
  return (
    <div className="bg-background grid w-full max-w-md gap-2 rounded-lg border p-4 text-xs">
      <div className="flex items-start justify-between gap-4">
        <div className="grid gap-1">
          <span className="text-foreground text-sm font-medium">Acme Corp</span>
          <span className="text-muted-foreground">Today, 30-minute candles</span>
        </div>
        <div className="grid gap-1 text-right font-mono tabular-nums">
          <span className="text-foreground text-sm font-medium">$218.40</span>
          <span className="text-emerald-700 dark:text-emerald-400">+$4.60 (+2.15%)</span>
        </div>
      </div>
      <CandlestickChart data={data} config={chartConfig} xDataKey="time" className="h-52 w-full">
        <CandlestickChart.XAxis />
        <CandlestickChart.YAxis tickFormatter={(value) => `$${value}`} />
        <CandlestickChart.Tooltip valueFormatter={usd} />
        <CandlestickChart.ReferenceLine y={213.8} label="Previous close" labelPosition="end" />
        <CandlestickChart.Candles />
      </CandlestickChart>
    </div>
  );
}
