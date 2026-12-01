"use client";

import { AreaChart, type ChartConfig } from "@/registry/default/charts/area-chart";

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

const stackTypes = [
  "default",
  "stacked",
  "expanded",
] as const;

export function ExampleStackingAreaChart() {
  return (
    <div className="grid w-full grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-6">
      {stackTypes.map((stackType) => (
        <figure key={stackType} className="m-0 flex min-w-0 flex-col gap-1">
          <figcaption className="text-muted-foreground font-mono text-xs">{stackType}</figcaption>
          <AreaChart
            data={data}
            config={chartConfig}
            xDataKey="day"
            className="h-44 w-full"
            stackType={stackType} // [!code highlight]
          >
            <AreaChart.XAxis dataKey="day" />
            <AreaChart.Tooltip />
            <AreaChart.Area dataKey="online" strokeVariant="solid" />
            <AreaChart.Area dataKey="store" strokeVariant="solid" />
          </AreaChart>
        </figure>
      ))}
    </div>
  );
}
