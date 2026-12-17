"use client";

import { SlopeChart, type ChartConfig } from "@/registry/default/charts/slope-chart";

// Scenario: Course completion
const data = [
  { name: "Studio", start: 85, end: 92 },
  { name: "History", start: 76, end: 79 },
  { name: "Theory", start: 65, end: 83 },
  { name: "Music", start: 70, end: 66 },
  { name: "Dance", start: 54, end: 62 },
];

const chartConfig = {
  start: { label: "Fall", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  end: { label: "Spring", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  Studio: { label: "Studio", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  History: { label: "History", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  Theory: { label: "Theory", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  Music: { label: "Music", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  Dance: { label: "Dance", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
} satisfies ChartConfig;

const best = data.reduce((a, b) => (b.end - b.start > a.end - a.start ? b : a));
export function CoursesSlopeChart() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Completion rates</span>
        <span className="text-muted-foreground text-xs">Five courses</span>
      </div>
      <SlopeChart
        data={data}
        config={chartConfig}
        changeFormatter={(value) => `${value} pp`}
        className="min-h-44 w-full flex-1"
      >
        <SlopeChart.Labels />
        <SlopeChart.Tooltip valueFormatter={(value) => `${value}%`} />
        <SlopeChart.Lines radius={4} />
      </SlopeChart>
      <div className="text-muted-foreground border-border border-t pt-3 text-xs leading-5">
        <span className="text-primary font-medium">{best.name}</span> gained {best.end - best.start} percentage
        points, the largest increase.
      </div>
    </div>
  );
}
