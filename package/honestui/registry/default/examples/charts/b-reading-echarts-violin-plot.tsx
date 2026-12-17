"use client";

import { ViolinPlot, type ChartConfig } from "@/registry/default/charts/violin-plot";

// Scenario: Reading time
const data = [
  { name: "News", values: [1, 1, 2, 2, 2, 2, 2, 3, 3, 4, 4, 4, 5, 6, 7, 8] },
  { name: "Guide", values: [3, 5, 5, 6, 7, 7, 8, 8, 9, 9, 10, 12] },
  { name: "Essay", values: [4, 6, 6, 7, 8, 10, 12, 12, 13, 13, 14, 15, 15, 16, 17, 18, 18, 19, 20, 22] },
];

const chartConfig = {
  News: { label: "News", colors: { light: ["#475569"], dark: ["#94a3b8"] } },
  Guide: { label: "Guide", colors: { light: ["#475569"], dark: ["#94a3b8"] } },
  Essay: { label: "Essay", colors: { light: ["#475569"], dark: ["#94a3b8"] } },
} satisfies ChartConfig;

export function ReadingViolinPlot() {
  return (
    <div className="grid h-full w-full min-w-0 items-center gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_11rem] sm:gap-8">
      <ViolinPlot data={data} config={chartConfig} min={0} className="h-44 min-w-0 w-full sm:h-full sm:min-h-56">
        <ViolinPlot.Grid />
        <ViolinPlot.XAxis />
        <ViolinPlot.YAxis tickFormatter={(value) => `${value}m`} />
        <ViolinPlot.Tooltip valueFormatter={(value) => `${value} min`} />
        <ViolinPlot.Violins showBox={false} />
      </ViolinPlot>
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Reading sessions</span>
          <span className="text-muted-foreground text-xs">By article format</span>
        </div>
        <ol className="grid grid-cols-2 gap-x-5 gap-y-2 text-xs sm:grid-cols-1 sm:gap-y-2.5">
          {data.map((row) => (
            <li key={row.name} className="flex items-center justify-between gap-2 tabular-nums">
              <span className="text-muted-foreground">{row.name}</span>
              <span className="text-primary font-medium">{row.values.length} reads</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
