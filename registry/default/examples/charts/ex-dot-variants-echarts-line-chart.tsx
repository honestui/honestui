"use client";

import { LineChart, type ChartConfig } from "@/registry/default/charts/line-chart";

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
  "border",
  "colored-border",
  "ping",
] as const;

export function ExampleDotVariantsLineChart() {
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
            <LineChart.Line dataKey="online" strokeWidth={1.5}>
              <LineChart.Dot variant={variant} /> {/* [!code highlight] */}
              <LineChart.ActiveDot variant={variant} />
            </LineChart.Line>
          </LineChart>
        </figure>
      ))}
    </div>
  );
}
