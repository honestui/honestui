"use client";

import { GanttChart, type ChartConfig } from "@/registry/default/charts/gantt-chart";

// Scenario: Studio residencies
const data = [
  { name: "Osei", start: "2026-03-01", end: "2026-03-12", category: "east" },
  { name: "Sato", start: "2026-03-13", end: "2026-03-27", category: "east" },
  { name: "Lin", start: "2026-03-03", end: "2026-03-17", category: "west" },
  { name: "Neri", start: "2026-03-18", end: "2026-03-29", category: "west" },
  { name: "Ng", start: "2026-03-06", end: "2026-03-15", category: "loft" },
  { name: "Voss", start: "2026-03-16", end: "2026-03-31", category: "loft" },
];

const chartConfig = {
  east: { label: "East", colors: { light: ["#d97706"], dark: ["#f59e0b"] } },
  west: { label: "West", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
  loft: { label: "Loft", colors: { light: ["#4f46e5"], dark: ["#818cf8"] } },
} satisfies ChartConfig;

const nights = data.reduce(
  (total, stay) => total + (Date.parse(stay.end) - Date.parse(stay.start)) / 86_400_000,
  0,
);
export function ResidencyGanttChart() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-start gap-x-6 gap-y-2 sm:gap-x-10">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Artists</span>
          <span className="text-primary text-lg font-semibold tracking-tight tabular-nums sm:text-xl">
            {data.length}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Studios</span>
          <span className="text-primary text-lg font-semibold tracking-tight tabular-nums sm:text-xl">
            {Object.keys(chartConfig).length}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Booked nights</span>
          <span className="text-primary text-lg font-semibold tracking-tight tabular-nums sm:text-xl">
            {nights}
          </span>
        </div>
      </div>
      <GanttChart data={data} config={chartConfig} className="min-h-48 w-full flex-1">
        <GanttChart.Grid />
        <GanttChart.XAxis />
        <GanttChart.YAxis />
        <GanttChart.Tooltip />
        <GanttChart.Legend variant="rounded-square" align="right" />
        <GanttChart.Tasks radius={16} thickness={0.56} />
      </GanttChart>
    </div>
  );
}
