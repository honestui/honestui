"use client";

import { PieChart, type ChartConfig } from "@/registry/default/charts/pie-chart";

// Scenario: Monthly household budget in dollars (sample data)
const data = [
  { category: "housing", spent: 1450 },
  { category: "food", spent: 620 },
  { category: "transport", spent: 310 },
  { category: "savings", spent: 540 },
];

const chartConfig = {
  housing: { label: "Housing", colors: { light: ["#3b82f6"], dark: ["#60a5fa"] } },
  food: { label: "Food", colors: { light: ["#10b981"], dark: ["#34d399"] } },
  transport: { label: "Transport", colors: { light: ["#f59e0b"], dark: ["#fbbf24"] } },
  savings: { label: "Savings", colors: { light: ["#8b5cf6"], dark: ["#a78bfa"] } },
} satisfies ChartConfig;

const shapes = [
  { name: "Pie", pie: {} },
  { name: "Donut", pie: { innerRadius: "55%" } },
  { name: "Spaced and rounded", pie: { innerRadius: "55%", paddingAngle: 4, cornerRadius: 6 } },
  { name: "Half donut", pie: { innerRadius: "55%", startAngle: 0, endAngle: 180 } },
];

export function ExampleShapesPieChart() {
  return (
    <div className="grid w-full grid-cols-2 gap-x-4 gap-y-6">
      {shapes.map(({ name, pie }) => (
        <figure key={name} className="m-0 flex min-w-0 flex-col gap-1">
          <figcaption className="text-muted-foreground text-center text-xs">{name}</figcaption>
          <PieChart
            data={data}
            dataKey="spent"
            nameKey="category"
            config={chartConfig}
            className="h-44 w-full"
          >
            <PieChart.Tooltip />
            <PieChart.Pie {...pie} /> {/* [!code highlight] */}
          </PieChart>
        </figure>
      ))}
    </div>
  );
}
