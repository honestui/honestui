"use client";

import { SunburstChart, type ChartConfig } from "@/registry/default/charts/sunburst-chart";

// Scenario: Operations budget
const data = [
  {
    name: "people",
    children: [
      {
        name: "Sales",
        children: [
          { name: "North", value: 120 },
          { name: "South", value: 80 },
        ],
      },
      {
        name: "Support",
        children: [
          { name: "Email", value: 56 },
          { name: "Chat", value: 44 },
        ],
      },
      {
        name: "Ops",
        children: [
          { name: "Day", value: 55 },
          { name: "Night", value: 42 },
        ],
      },
    ],
  },
  {
    name: "systems",
    children: [
      {
        name: "Hosting",
        children: [
          { name: "Compute", value: 84 },
          { name: "Storage", value: 56 },
        ],
      },
      {
        name: "Devices",
        children: [
          { name: "Phones", value: 20 },
          { name: "Laptops", value: 30 },
        ],
      },
    ],
  },
  {
    name: "space",
    children: [
      {
        name: "Offices",
        children: [
          { name: "Rent", value: 98 },
          { name: "Utilities", value: 26 },
        ],
      },
      {
        name: "Studios",
        children: [
          { name: "Rent", value: 36 },
          { name: "Insurance", value: 12 },
        ],
      },
    ],
  },
];

const chartConfig = {
  people: { label: "Staff", colors: { light: ["#4f46e5"], dark: ["#818cf8"] } },
  systems: { label: "Systems", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
  space: { label: "Space", colors: { light: ["#d97706"], dark: ["#f59e0b"] } },
} satisfies ChartConfig;

export function NestedSunburstChart() {
  return (
    <SunburstChart data={data} config={chartConfig} className="h-full w-full p-4">
      <SunburstChart.Legend />
      <SunburstChart.Tooltip valueFormatter={(value) => `$${value}k`} />
      <SunburstChart.Rings radius={1} gap={1.5} />
    </SunburstChart>
  );
}
