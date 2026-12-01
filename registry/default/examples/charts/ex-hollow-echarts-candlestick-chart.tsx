"use client";

import { CandlestickChart, type ChartConfig } from "@/registry/default/charts/candlestick-chart";

// Scenario: Two weeks of a currency rate
const data = [
  { day: "Mon 1", open: 1.082, high: 1.089, low: 1.079, close: 1.087 },
  { day: "Tue 2", open: 1.087, high: 1.091, low: 1.084, close: 1.085 },
  { day: "Wed 3", open: 1.085, high: 1.086, low: 1.076, close: 1.078 },
  { day: "Thu 4", open: 1.078, high: 1.084, low: 1.075, close: 1.083 },
  { day: "Fri 5", open: 1.083, high: 1.094, low: 1.081, close: 1.092 },
  { day: "Mon 8", open: 1.092, high: 1.097, low: 1.089, close: 1.095 },
  { day: "Tue 9", open: 1.095, high: 1.096, low: 1.086, close: 1.088 },
  { day: "Wed 10", open: 1.088, high: 1.093, low: 1.085, close: 1.091 },
  { day: "Thu 11", open: 1.091, high: 1.099, low: 1.09, close: 1.098 },
  { day: "Fri 12", open: 1.098, high: 1.101, low: 1.093, close: 1.094 },
];

const chartConfig = {
  up: { label: "Rose", colors: { light: ["#0369a1"], dark: ["#38bdf8"] } },
  down: { label: "Fell", colors: { light: ["#c2410c"], dark: ["#fb923c"] } },
} satisfies ChartConfig;

const rate = (value: number) => value.toFixed(3);

export function ExampleHollowCandlestickChart() {
  return (
    <CandlestickChart data={data} config={chartConfig} xDataKey="day" className="h-full w-full p-4">
      <CandlestickChart.Grid />
      <CandlestickChart.XAxis />
      <CandlestickChart.YAxis position="left" tickFormatter={rate} />
      <CandlestickChart.Tooltip valueFormatter={rate} />
      <CandlestickChart.Candles variant="hollow" maxWidth={20} /> {/* [!code highlight] */}
    </CandlestickChart>
  );
}
