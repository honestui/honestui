"use client";

import { GanttChart, type ChartConfig } from "@/registry/default/charts/gantt-chart";

// Scenario: Issue production
const data = [
  { name: "Pitch", start: "2026-10-01", end: "2026-10-04", category: "edit" },
  { name: "Reporting", start: "2026-10-05", end: "2026-10-13", category: "edit", dependsOn: ["Pitch"] },
  { name: "Draft", start: "2026-10-14", end: "2026-10-18", category: "edit", dependsOn: ["Reporting"] },
  { name: "Copy edit", start: "2026-10-19", end: "2026-10-22", category: "edit", dependsOn: ["Draft"] },
  { name: "Layout", start: "2026-10-23", end: "2026-10-27", category: "press", dependsOn: ["Copy edit"] },
  { name: "Publish", start: "2026-10-28", category: "press", dependsOn: ["Layout"] },
];

const chartConfig = {
  edit: { label: "Editorial", colors: { light: ["#18181b"], dark: ["#fafafa"] } },
  press: { label: "Publishing", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
} satisfies ChartConfig;

export function EditorialGanttChart() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Issue 07</span>
        <span className="text-muted-foreground text-xs">October 2026</span>
      </div>
      <GanttChart data={data} config={chartConfig} className="min-h-44 w-full flex-1">
        <GanttChart.Grid />
        <GanttChart.XAxis />
        <GanttChart.YAxis />
        <GanttChart.Tooltip />
        <GanttChart.Dependencies />
        <GanttChart.Tasks thickness={0.38} radius={2} />
      </GanttChart>
      <div className="text-muted-foreground border-border border-t pt-3 text-xs leading-5">
        The feature goes to layout on <strong className="text-primary font-medium">Oct 23</strong>, five days
        before publication.
      </div>
    </div>
  );
}
