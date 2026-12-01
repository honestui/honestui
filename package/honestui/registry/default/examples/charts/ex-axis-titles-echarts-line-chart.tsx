"use client";

import { LineChart, type ChartConfig } from "@/registry/default/charts/line-chart";

// Scenario: Average daily temperature by month (sample data)
const data = [
  { month: "Jan", temperature: 4.2 },
  { month: "Feb", temperature: 5.1 },
  { month: "Mar", temperature: 8.4 },
  { month: "Apr", temperature: 11.9 },
  { month: "May", temperature: 15.6 },
  { month: "Jun", temperature: 18.8 },
  { month: "Jul", temperature: 21.3 },
  { month: "Aug", temperature: 20.9 },
];

const chartConfig = {
  temperature: { label: "Temperature", colors: { light: ["#ea580c"], dark: ["#fb923c"] } },
} satisfies ChartConfig;

export function ExampleAxisTitlesLineChart() {
  return (
    <LineChart data={data} config={chartConfig} className="h-full w-full p-4">
      <LineChart.Grid />
      <LineChart.XAxis dataKey="month" label="Month" /> {/* [!code highlight] */}
      <LineChart.YAxis
        label="Average temperature" // [!code highlight]
        tickFormatter={(value) => `${value}°C`} // [!code highlight]
      />
      <LineChart.Tooltip />
      <LineChart.Line dataKey="temperature" strokeWidth={1.5} />
    </LineChart>
  );
}
