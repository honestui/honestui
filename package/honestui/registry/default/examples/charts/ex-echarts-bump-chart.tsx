"use client";

import { BumpChart, type ChartConfig } from "@/registry/default/charts/bump-chart";

// Scenario: Store rankings by monthly sales
const data = [
  { period: "Jan", central: 3, harbor: 1, park: 4, union: 2 },
  { period: "Feb", central: 2, harbor: 1, park: 3, union: 4 },
  { period: "Mar", central: 1, harbor: 3, park: 2, union: 4 },
  { period: "Apr", central: 2, harbor: 4, park: 1, union: 3 },
  { period: "May", central: 1, harbor: 3, park: 2, union: 4 },
  { period: "Jun", central: 1, harbor: 2, park: 4, union: 3 },
];

const chartConfig = {
  central: { label: "Central", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  harbor: { label: "Harbor", colors: { light: ["#059669"], dark: ["#10b981"] } },
  park: { label: "Park", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
  union: { label: "Union", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
} satisfies ChartConfig;

export function ExampleBumpChart() {
  return (
    <BumpChart data={data} config={chartConfig} xDataKey="period" className="h-full w-full p-4">
      <BumpChart.Grid />
      <BumpChart.XAxis />
      <BumpChart.YAxis />
      <BumpChart.Legend />
      <BumpChart.Tooltip />
      <BumpChart.Line dataKey="central" curveType="smooth" />
      <BumpChart.Line dataKey="harbor" curveType="smooth" />
      <BumpChart.Line dataKey="park" curveType="smooth" />
      <BumpChart.Line dataKey="union" curveType="smooth" />
    </BumpChart>
  );
}
