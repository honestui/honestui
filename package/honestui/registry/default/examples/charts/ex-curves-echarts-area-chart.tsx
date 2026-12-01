"use client";

import { AreaChart, type ChartConfig } from "@/registry/default/charts/area-chart";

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

const curves = [
  "linear",
  "smooth",
  "monotone",
  "bump",
  "natural",
  "step",
] as const;

export function ExampleCurvesAreaChart() {
  return (
    <div className="grid w-full grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-6">
      {curves.map((curve) => (
        <figure key={curve} className="m-0 flex min-w-0 flex-col gap-1">
          <figcaption className="text-muted-foreground font-mono text-xs">{curve}</figcaption>
          <AreaChart
            data={data}
            config={chartConfig}
            xDataKey="day"
            className="h-44 w-full"
            curveType={curve} // [!code highlight]
          >
            <AreaChart.XAxis dataKey="day" />
            <AreaChart.Tooltip />
            <AreaChart.Area dataKey="online" strokeVariant="solid" />
          </AreaChart>
        </figure>
      ))}
    </div>
  );
}
