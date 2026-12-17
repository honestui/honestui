"use client";

import { RangeBarChart, type ChartConfig } from "@/registry/default/charts/range-bar-chart";

// Scenario: Front desk shifts
const data = [
  { name: "Maya", low: 7, high: 15, category: "open" },
  { name: "Lou", low: 8, high: 16, category: "open" },
  { name: "Jules", low: 9, high: 15, category: "open" },
  { name: "Sam", low: 13, high: 21, category: "close" },
  { name: "Ari", low: 14, high: 22, category: "close" },
];

const chartConfig = {
  open: { label: "Opening", colors: { light: ["#0284c7"], dark: ["#38bdf8"] } },
  close: { label: "Closing", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
} satisfies ChartConfig;

const hours = data.reduce((sum, shift) => sum + shift.high - shift.low, 0);
export function ShiftsRangeBarChart() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Front desk</span>
          <span className="text-muted-foreground text-xs">Saturday schedule</span>
        </div>
        <span className="text-primary text-lg font-semibold tracking-tight tabular-nums sm:text-xl">
          {hours} staff hours
        </span>
      </div>
      <RangeBarChart data={data} config={chartConfig} min={7} max={22} className="min-h-48 w-full flex-1">
        <RangeBarChart.Grid />
        <RangeBarChart.XAxis tickFormatter={(value) => `${value}:00`} />
        <RangeBarChart.YAxis />
        <RangeBarChart.Tooltip valueFormatter={(value) => `${value} h`} />
        <RangeBarChart.Legend variant="circle" align="left" />
        <RangeBarChart.Bars radius={5} thickness={0.48} />
      </RangeBarChart>
    </div>
  );
}
