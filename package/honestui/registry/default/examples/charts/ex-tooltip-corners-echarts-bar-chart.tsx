"use client";

import { BarChart, type ChartConfig } from "@/registry/default/charts/bar-chart";

// Scenario: Orders per day in one week (sample data)
const data = [
  { day: "Mon", online: 182, store: 124 },
  { day: "Tue", online: 214, store: 131 },
  { day: "Wed", online: 198, store: 152 },
  { day: "Thu", online: 246, store: 148 },
  { day: "Fri", online: 291, store: 187 },
  { day: "Sat", online: 268, store: 224 },
];

const chartConfig = {
  online: { label: "Online orders", colors: { light: ["#2563eb"], dark: ["#60a5fa"] } },
  store: { label: "Store orders", colors: { light: ["#ea580c"], dark: ["#fb923c"] } },
} satisfies ChartConfig;

const corners = [
  "sm",
  "md",
  "lg",
  "xl",
] as const;

export function ExampleTooltipCornersBarChart() {
  return (
    <div className="grid w-full grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
      {corners.map((corner) => (
        <figure key={corner} className="m-0 flex min-w-0 flex-col gap-1">
          <figcaption className="text-muted-foreground font-mono text-xs">{corner}</figcaption>
          <BarChart data={data} config={chartConfig} className="h-44 w-full">
            <BarChart.XAxis dataKey="day" />
            <BarChart.Tooltip roundness={corner} defaultIndex={2} /> {/* [!code highlight] */}
            <BarChart.Bar dataKey="online" />
            <BarChart.Bar dataKey="store" />
          </BarChart>
        </figure>
      ))}
    </div>
  );
}
