"use client";

import { DumbbellChart, type ChartConfig } from "@/registry/default/charts/dumbbell-chart";

// Scenario: Asking and signed rents
const data = [
  { name: "Center", start: 2450, end: 2260 },
  { name: "North", start: 1890, end: 1710 },
  { name: "Quay", start: 2690, end: 2610 },
  { name: "Hills", start: 2100, end: 1960 },
  { name: "Park", start: 2190, end: 2010 },
];

const chartConfig = {
  start: { label: "Asking", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
  end: { label: "Signed", colors: { light: ["#18181b"], dark: ["#fafafa"] } },
} satisfies ChartConfig;

const average = data.reduce((sum, row) => sum + row.start - row.end, 0) / data.length;
export function RentDumbbellChart() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-col gap-1">
        <span className="text-muted-foreground text-xs">Average saving</span>
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
            ${average}
          </span>
          <span className="text-muted-foreground text-xs">per month</span>
        </div>
      </div>
      <DumbbellChart data={data} config={chartConfig} className="min-h-48 w-full flex-1">
        <DumbbellChart.Grid />
        <DumbbellChart.XAxis tickFormatter={(value) => `$${value.toLocaleString("en-US")}`} />
        <DumbbellChart.YAxis />
        <DumbbellChart.Legend verticalAlign="top" align="right" />
        <DumbbellChart.Tooltip valueFormatter={(value) => `$${value.toLocaleString("en-US")}`} />
        <DumbbellChart.Dots hollowStart strokeWidth={1.5} />
      </DumbbellChart>
    </div>
  );
}
