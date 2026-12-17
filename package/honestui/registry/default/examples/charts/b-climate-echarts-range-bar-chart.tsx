"use client";

import { RangeBarChart, type ChartConfig } from "@/registry/default/charts/range-bar-chart";

// Scenario: Seasonal temperatures
const data = [
  { name: "Jan", low: -7, high: 4 },
  { name: "Mar", low: -1, high: 12 },
  { name: "May", low: 8, high: 23 },
  { name: "Jul", low: 17, high: 31 },
  { name: "Sep", low: 11, high: 24 },
  { name: "Nov", low: 1, high: 10 },
];

const chartConfig = {
  range: { label: "Low to high", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
} satisfies ChartConfig;

const widest = data.reduce((a, b) => (a.high - a.low >= b.high - b.low ? a : b));
export function ClimateRangeBarChart() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-col gap-1">
        <span className="text-muted-foreground text-xs">Widest daily range</span>
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
            {widest.high - widest.low}°C
          </span>
          <span className="text-muted-foreground text-xs">
            {widest.name} · {widest.low}° to {widest.high}°
          </span>
        </div>
      </div>
      <RangeBarChart data={data} config={chartConfig} className="min-h-48 w-full flex-1">
        <RangeBarChart.Grid />
        <RangeBarChart.XAxis tickFormatter={(value) => `${value}°`} />
        <RangeBarChart.YAxis />
        <RangeBarChart.Tooltip valueFormatter={(value) => `${value}°C`} />
        <RangeBarChart.Bars thickness={0.28} radius={16} />
      </RangeBarChart>
    </div>
  );
}
