"use client";

import { Heatmap, type ChartConfig } from "@/registry/default/charts/heatmap";

// Scenario: Cohort retention
const cohorts = [
  { cohort: "Apr 6", size: 250, active: [193, 154, 138, 122, 110, 99] },
  { cohort: "Apr 13", size: 300, active: [249, 207, 177, 165, 141] },
  { cohort: "Apr 20", size: 400, active: [332, 282, 244, 228] },
  { cohort: "Apr 27", size: 350, active: [294, 249, 215] },
  { cohort: "May 4", size: 500, active: [445, 371] },
  { cohort: "May 11", size: 600, active: [534] },
];
const data = cohorts.flatMap(({ cohort, size, active }) =>
  active.map((users, index) => ({
    cohort,
    week: "W" + (index + 1),
    retained: Math.round((users / size) * 100),
  })),
);

const chartConfig = {
  retained: {
    label: "Retained",
    colors: {
      light: ["#dbeafe", "#93c5fd", "#3b82f6", "#1d4ed8", "#1e3a8a"],
      dark: ["#172554", "#1e40af", "#2563eb", "#60a5fa", "#bfdbfe"],
    },
  },
} satisfies ChartConfig;

export function CohortHeatmap() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Weekly retention</span>
        <span className="text-muted-foreground text-xs">By signup week</span>
      </div>
      <Heatmap
        data={data}
        config={chartConfig}
        xDataKey="week"
        yDataKey="cohort"
        valueDataKey="retained"
        min={0}
        max={100}
        ariaLabel="Weekly retention by signup week. Unobserved weeks are blank."
        className="min-h-44 w-full flex-1"
      >
        <Heatmap.XAxis />
        <Heatmap.YAxis />
        <Heatmap.Tooltip valueFormatter={(value) => `${value}%`} />
        <Heatmap.Cells showValues radius={4} gap={3} valueFormatter={(value) => `${value}%`} />
      </Heatmap>
      <p className="text-muted-foreground text-xs">Blank cells mark weeks still to come.</p>
    </div>
  );
}
