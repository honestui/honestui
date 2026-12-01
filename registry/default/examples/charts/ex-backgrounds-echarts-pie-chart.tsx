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

const backgrounds = [
  "dots",
  "grid",
  "cross-hatch",
  "diagonal-lines",
  "plus",
  "falling-triangles",
  "4-pointed-star",
  "tiny-checkers",
  "overlapping-circles",
  "wiggle-lines",
  "bubbles",
] as const;

export function ExampleBackgroundsPieChart() {
  return (
    <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-4">
      {backgrounds.map((background) => (
        <figure key={background} className="m-0 flex min-w-0 flex-col gap-1">
          <figcaption className="text-muted-foreground font-mono text-xs">{background}</figcaption>
          <PieChart
            data={data}
            dataKey="spent"
            nameKey="category"
            config={chartConfig}
            className="h-32 w-full"
          >
            <PieChart.Background variant={background} /> {/* [!code highlight] */}
            <PieChart.Pie innerRadius="28%" outerRadius="55%" />
          </PieChart>
        </figure>
      ))}
    </div>
  );
}
