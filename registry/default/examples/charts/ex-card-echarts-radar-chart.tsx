"use client";

import { RadarChart, type ChartConfig } from "@/registry/default/charts/radar-chart";

// Scenario: A hotel's guest scores with the numbers written beside the shape
const data = [
  { area: "Location", score: 9.1 },
  { area: "Rooms", score: 8.4 },
  { area: "Staff", score: 9.4 },
  { area: "Breakfast", score: 7.2 },
  { area: "Wi-Fi", score: 6.1 },
  { area: "Value", score: 7.9 },
];

const chartConfig = {
  score: { label: "Guest score", colors: { light: ["#2563eb"], dark: ["#60a5fa"] } },
} satisfies ChartConfig;

export function ExampleCardRadarChart() {
  return (
    <div className="bg-background grid w-full max-w-lg gap-3 rounded-lg border p-4 text-xs">
      <div className="grid gap-1">
        <span className="text-foreground text-sm font-medium">Harbor Hotel guest scores</span>
        <span className="text-muted-foreground">Staff score highest. Wi-Fi is the weakest area.</span>
      </div>
      <div className="grid items-center gap-4 sm:grid-cols-[1fr_9rem]">
        <RadarChart
          className="h-60 w-full"
          data={data}
          nameKey="area"
          config={chartConfig}
          max={10}
          ariaLabel="Guest scores out of 10 across six areas. Staff is highest at 9.4 and Wi-Fi is lowest at 6.1."
        >
          <RadarChart.Grid rings={5} />
          <RadarChart.Axis />
          <RadarChart.Tooltip valueFormatter={(value) => value.toFixed(1)} />
          <RadarChart.Radar dataKey="score" dot="default" />
        </RadarChart>
        <dl className="grid gap-2">
          {data.map((row) => (
            <div key={row.area} className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{row.area}</dt>
              <dd className="text-foreground font-mono tabular-nums">{row.score.toFixed(1)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
