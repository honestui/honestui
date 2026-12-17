"use client";

import { SunburstChart, type ChartConfig } from "@/registry/default/charts/sunburst-chart";

// Scenario: Build output
const categories = [
  {
    name: "script",
    children: [
      { name: "App", value: 138 },
      { name: "Editor", value: 68 },
      { name: "Vendor", value: 54 },
    ],
  },
  {
    name: "styles",
    children: [
      { name: "Base", value: 21 },
      { name: "Theme", value: 14 },
    ],
  },
  {
    name: "assets",
    children: [
      { name: "Images", value: 76 },
      { name: "Fonts", value: 48 },
    ],
  },
];
const data = categories.map((row) => ({
  ...row,
  value: row.children.reduce((sum, child) => sum + child.value, 0),
}));

const chartConfig = {
  script: { label: "Scripts", colors: { light: ["#4f46e5"], dark: ["#818cf8"] } },
  styles: { label: "Styles", colors: { light: ["#0284c7"], dark: ["#38bdf8"] } },
  assets: { label: "Assets", colors: { light: ["#d97706"], dark: ["#f59e0b"] } },
} satisfies ChartConfig;

const total = data.reduce((sum, row) => sum + row.value, 0);
export function StorageSunburstChart() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Bundle size</span>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
              {total} kB
            </span>
          </div>
        </div>
        <span className="text-muted-foreground text-xs">
          {Math.abs(500 - total)} kB {total <= 500 ? "under" : "over"} budget
        </span>
      </div>
      <SunburstChart data={data} config={chartConfig} className="min-h-48 w-full flex-1">
        <SunburstChart.Legend />
        <SunburstChart.Tooltip valueFormatter={(value) => `${value} kB`} />
        <SunburstChart.Rings innerRadius={16} radius={2} />
      </SunburstChart>
    </div>
  );
}
