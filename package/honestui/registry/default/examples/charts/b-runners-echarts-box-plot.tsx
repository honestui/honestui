"use client";

import { BoxPlot, type ChartConfig } from "@/registry/default/charts/box-plot";

// Scenario: Build runners
const data = [
  { name: "Small", values: [74, 80, 83, 88, 90, 99, 104, 117, 119, 123, 128, 155] },
  { name: "Medium", values: [48, 51, 54, 60, 62, 65, 67, 72, 79, 80, 88, 98] },
  { name: "Large", values: [32, 36, 38, 41, 42, 44, 46, 49, 50, 52, 55, 61] },
  { name: "XL", values: [23, 24, 26, 27, 28, 30, 32, 34, 35, 38, 40, 43] },
];

const chartConfig = {
  Small: { label: "Small", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  Medium: { label: "Medium", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  Large: { label: "Large", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  XL: { label: "XL", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
} satisfies ChartConfig;

function median(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return Math.round((sorted[mid] + sorted[sorted.length - 1 - mid]) / 2);
}
export function RunnersBoxPlot() {
  return (
    <div className="grid h-full w-full min-w-0 items-center gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_11rem] sm:gap-8">
      <BoxPlot data={data} config={chartConfig} min={0} className="h-44 min-w-0 w-full sm:h-full sm:min-h-56">
        <BoxPlot.Grid />
        <BoxPlot.XAxis />
        <BoxPlot.YAxis tickFormatter={(value) => `${value} s`} />
        <BoxPlot.Tooltip valueFormatter={(value) => `${value} s`} />
        <BoxPlot.Boxes variant="solid" width={0.46} />
      </BoxPlot>
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Median build</span>
          <span className="text-muted-foreground text-xs">12 runs per machine</span>
        </div>
        <ol className="grid grid-cols-2 gap-x-5 gap-y-2 text-xs sm:grid-cols-1 sm:gap-y-2.5">
          {data.map((row) => (
            <li key={row.name} className="flex items-center justify-between gap-2 tabular-nums">
              <span className="text-muted-foreground">{row.name}</span>
              <span className="text-primary font-medium">{median(row.values)} s</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
