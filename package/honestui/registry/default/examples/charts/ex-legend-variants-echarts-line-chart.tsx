"use client";

import { LineChart, type ChartConfig } from "@/registry/default/charts/line-chart";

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

const variants = [
  "rounded-square",
  "square",
  "circle",
  "circle-outline",
  "rounded-square-outline",
  "vertical-bar",
  "horizontal-bar",
] as const;

export function ExampleLegendVariantsLineChart() {
  return (
    <div className="grid w-full grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-6">
      {variants.map((variant) => (
        <figure key={variant} className="m-0 flex min-w-0 flex-col gap-1">
          <figcaption className="text-muted-foreground font-mono text-xs">{variant}</figcaption>
          <LineChart
            data={data}
            config={chartConfig}
            xDataKey="day"
            className="h-40 w-full"
          >
            <LineChart.XAxis dataKey="day" />
            <LineChart.Tooltip />
            <LineChart.Legend variant={variant} align="left" /> {/* [!code highlight] */}
            <LineChart.Line dataKey="online" />
            <LineChart.Line dataKey="store" />
          </LineChart>
        </figure>
      ))}
    </div>
  );
}
