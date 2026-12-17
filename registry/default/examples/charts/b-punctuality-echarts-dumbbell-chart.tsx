"use client";

import { DumbbellChart, type ChartConfig } from "@/registry/default/charts/dumbbell-chart";

// Scenario: On-time arrivals
const data = [
  { name: "Boston", start: 74, end: 89 },
  { name: "Denver", start: 80, end: 82 },
  { name: "Detroit", start: 68, end: 91 },
  { name: "Miami", start: 83, end: 76 },
  { name: "Seattle", start: 87, end: 93 },
  { name: "Austin", start: 77, end: 85 },
];

const chartConfig = {
  start: { label: "Winter", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  end: { label: "Spring", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
} satisfies ChartConfig;

const best = data.reduce((a, b) => (b.end - b.start > a.end - a.start ? b : a));
export function PunctualityDumbbellChart() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">On-time arrivals</span>
          <span className="text-muted-foreground text-xs">Winter to spring</span>
        </div>
        <span className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
          {best.name} +{best.end - best.start} pp
        </span>
      </div>
      <DumbbellChart
        data={data}
        config={chartConfig}
        changeFormatter={(value) => `${value} pp`}
        className="min-h-48 w-full flex-1"
      >
        <DumbbellChart.Grid />
        <DumbbellChart.XAxis tickFormatter={(value) => `${value}%`} />
        <DumbbellChart.YAxis />
        <DumbbellChart.Legend variant="circle" />
        <DumbbellChart.Tooltip valueFormatter={(value) => `${value}%`} />
        <DumbbellChart.Dots radius={5} />
      </DumbbellChart>
    </div>
  );
}
