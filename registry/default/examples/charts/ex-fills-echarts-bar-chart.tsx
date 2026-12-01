"use client";

import { BarChart, type ChartConfig } from "@/registry/default/charts/bar-chart";

// Scenario: Orders per day in one week (sample data)
const data = [
  { day: "Mon", online: 182 },
  { day: "Tue", online: 214 },
  { day: "Wed", online: 198 },
  { day: "Thu", online: 246 },
  { day: "Fri", online: 291 },
  { day: "Sat", online: 268 },
];

const chartConfig = {
  online: { label: "Online orders", colors: { light: ["#2563eb"], dark: ["#60a5fa"] } },
} satisfies ChartConfig;

const variants = [
  "default",
  "hatched",
  "duotone",
  "duotone-reverse",
  "gradient",
  "stripped",
  "blocks",
  "expandable",
] as const;

export function ExampleFillsBarChart() {
  return (
    <div className="grid w-full grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-6">
      {variants.map((variant) => (
        <figure key={variant} className="m-0 flex min-w-0 flex-col gap-1">
          <figcaption className="text-muted-foreground font-mono text-xs">{variant}</figcaption>
          <BarChart
            data={data}
            config={chartConfig}
            xDataKey="day"
            className="h-36 w-full"
          >
            <BarChart.XAxis dataKey="day" tickFormatter={(day) => day.slice(0, 1)} />
            <BarChart.Tooltip />
            <BarChart.Bar dataKey="online" variant={variant} /> {/* [!code highlight] */}
          </BarChart>
        </figure>
      ))}
    </div>
  );
}
