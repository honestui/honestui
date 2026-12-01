"use client";

import { BarChart, type ChartConfig } from "@/registry/default/charts/bar-chart";

// Scenario: Farmers market sales by stall (sample data)
const data = [
  { stall: "Bread and pastries", sales: 1840 },
  { stall: "Seasonal vegetables", sales: 1620 },
  { stall: "Cheese and dairy", sales: 1310 },
  { stall: "Cut flowers", sales: 940 },
  { stall: "Honey and preserves", sales: 680 },
];

const chartConfig = {
  sales: { label: "Sales", colors: { light: ["#2563eb"], dark: ["#60a5fa"] } },
} satisfies ChartConfig;

export function ExampleBarChart() {
  return (
    <BarChart
      data={data}
      config={chartConfig}
      className="h-full w-full p-4"
      layout="horizontal" // [!code highlight]
    >
      <BarChart.Grid />
      <BarChart.YAxis dataKey="stall" /> {/* [!code highlight] */}
      <BarChart.XAxis tickFormatter={(value) => `$${value}`} />
      <BarChart.Tooltip />
      <BarChart.Bar dataKey="sales" />
    </BarChart>
  );
}
