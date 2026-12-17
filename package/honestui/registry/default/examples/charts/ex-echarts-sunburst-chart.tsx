"use client";

import { SunburstChart, type ChartConfig } from "@/registry/default/charts/sunburst-chart";

// Scenario: Storage by folder and file type
const data = [
  {
    name: "projects",
    children: [
      { name: "Video", value: 124 },
      { name: "Design", value: 76 },
      { name: "Source", value: 54 },
      { name: "Audio", value: 36 },
    ],
  },
  {
    name: "library",
    children: [
      { name: "Photos", value: 82 },
      { name: "Music", value: 48 },
      { name: "Books", value: 24 },
    ],
  },
  {
    name: "backups",
    children: [
      { name: "Laptop", value: 51 },
      { name: "Phone", value: 19 },
    ],
  },
  {
    name: "system",
    children: [
      { name: "Apps", value: 24 },
      { name: "Cache", value: 12 },
    ],
  },
];

const chartConfig = {
  projects: { label: "Projects", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  library: { label: "Library", colors: { light: ["#059669"], dark: ["#10b981"] } },
  backups: { label: "Backups", colors: { light: ["#d97706"], dark: ["#f59e0b"] } },
  system: { label: "System", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
} satisfies ChartConfig;

export function ExampleSunburstChart() {
  return (
    <SunburstChart data={data} config={chartConfig} className="h-full w-full p-4">
      <SunburstChart.Legend />
      <SunburstChart.Tooltip valueFormatter={(value) => `${value} GB`} />
      <SunburstChart.Center label="Storage" />
      <SunburstChart.Rings />
    </SunburstChart>
  );
}
