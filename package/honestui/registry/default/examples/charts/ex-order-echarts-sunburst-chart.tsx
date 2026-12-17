"use client";

import { SunburstChart, type ChartConfig } from "@/registry/default/charts/sunburst-chart";

// Scenario: Hours in a day
const data = [
  { name: "night", children: [{ name: "Sleep", value: 6 }] },
  {
    name: "morning",
    children: [
      { name: "Breakfast", value: 1 },
      { name: "Commute", value: 1 },
      { name: "Work", value: 4 },
    ],
  },
  {
    name: "afternoon",
    children: [
      { name: "Lunch", value: 1 },
      { name: "Work", value: 4 },
      { name: "Commute", value: 1 },
    ],
  },
  {
    name: "evening",
    children: [
      { name: "Dinner", value: 1 },
      { name: "Leisure", value: 3 },
      { name: "Sleep", value: 2 },
    ],
  },
];

const chartConfig = {
  night: { label: "Night", colors: { light: ["#4f46e5"], dark: ["#818cf8"] } },
  morning: { label: "Morning", colors: { light: ["#0284c7"], dark: ["#38bdf8"] } },
  afternoon: { label: "Afternoon", colors: { light: ["#d97706"], dark: ["#f59e0b"] } },
  evening: { label: "Evening", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
} satisfies ChartConfig;

export function OrderSunburstChart() {
  return (
    <SunburstChart data={data} config={chartConfig} className="h-full w-full p-4">
      <SunburstChart.Legend />
      <SunburstChart.Tooltip valueFormatter={(value) => `${value} h`} />
      <SunburstChart.Center label="One day" />
      <SunburstChart.Rings sort="none" innerRadius={42} radius={5} />
    </SunburstChart>
  );
}
