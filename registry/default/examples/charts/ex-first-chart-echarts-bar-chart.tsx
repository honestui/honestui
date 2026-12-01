"use client";

import { BarChart, type ChartConfig } from "@/registry/default/charts/bar-chart";

// Scenario: Tasks completed each month (sample data)
const data = [
  { month: "Jan", completed: 18 },
  { month: "Feb", completed: 24 },
  { month: "Mar", completed: 21 },
  { month: "Apr", completed: 32 },
];

const chartConfig = {
  completed: { label: "Completed tasks", colors: { light: ["#2563eb"], dark: ["#60a5fa"] } },
} satisfies ChartConfig;

export function CompletedTasksChart() {
  return (
    <BarChart data={data} config={chartConfig} className="h-72 w-full">
      <BarChart.Grid />
      <BarChart.XAxis dataKey="month" />
      <BarChart.Tooltip />
      <BarChart.Bar dataKey="completed" />
    </BarChart>
  );
}
