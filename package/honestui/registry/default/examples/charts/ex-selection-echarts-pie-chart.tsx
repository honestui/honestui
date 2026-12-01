"use client";

import { useState } from "react";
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

export function ExampleSelectionPieChart() {
  const [selected, setSelected] = useState<string | null>("food");

  return (
    <div className="grid h-full w-full items-center gap-4 p-4 sm:grid-cols-2">
      <PieChart
        data={data}
        dataKey="spent"
        nameKey="category"
        config={chartConfig}
        className="h-64 w-full"
        selectedSector={selected} // [!code highlight]
        onSelectionChange={(selection) => setSelected(selection?.dataKey ?? null)} // [!code highlight]
      >
        <PieChart.Pie isClickable innerRadius="60%" paddingAngle={2} />
        <PieChart.Center label="Budget" valueFormatter={(value) => `$${value.toLocaleString("en-US")}`} />
      </PieChart>
      <div role="group" aria-label="Budget categories" className="flex flex-col gap-1">
        {data.map(({ category, spent }) => (
          <button
            key={category}
            type="button"
            aria-pressed={selected === category}
            onClick={() => setSelected(selected === category ? null : category)}
            className="text-foreground aria-pressed:bg-muted focus-visible:ring-ring flex justify-between rounded-md px-3 py-1.5 text-sm outline-none focus-visible:ring-2"
          >
            <span>{chartConfig[category as keyof typeof chartConfig].label}</span>
            <span className="tabular-nums">${spent.toLocaleString("en-US")}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
