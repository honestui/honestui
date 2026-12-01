"use client";

import { useState } from "react";
import { AreaChart, type ChartConfig } from "@/registry/default/charts/area-chart";

// Scenario: Orders per day in one week (sample data)
const data = [
  { day: "Mon", online: 182, store: 124 },
  { day: "Tue", online: 214, store: 131 },
  { day: "Wed", online: 198, store: 152 },
  { day: "Thu", online: 246, store: 148 },
  { day: "Fri", online: 291, store: 187 },
  { day: "Sat", online: 268, store: 224 },
];

const chartConfig = {
  online: { label: "Online orders", colors: { light: ["#2563eb"], dark: ["#60a5fa"] } },
  store: { label: "Store orders", colors: { light: ["#ea580c"], dark: ["#fb923c"] } },
} satisfies ChartConfig;

const choices = [
  { key: null, label: "Both" },
  { key: "online", label: "Online" },
  { key: "store", label: "Store" },
];

export function ExampleSelectionAreaChart() {
  const [selected, setSelected] = useState<string | null>("online");

  return (
    <div className="flex h-full w-full flex-col gap-2 p-4">
      <div role="group" aria-label="Orders shown" className="flex gap-1">
        {choices.map((choice) => (
          <button
            key={choice.label}
            type="button"
            aria-pressed={selected === choice.key}
            onClick={() => setSelected(choice.key)}
            className="text-muted-foreground aria-pressed:bg-muted aria-pressed:text-foreground focus-visible:ring-ring rounded-md px-2.5 py-1 text-sm outline-none focus-visible:ring-2"
          >
            {choice.label}
          </button>
        ))}
      </div>
      <AreaChart
        data={data}
        config={chartConfig}
        className="min-h-0 w-full flex-1"
        selectedDataKey={selected} // [!code highlight]
        onSelectionChange={setSelected} // [!code highlight]
      >
        <AreaChart.Grid />
        <AreaChart.XAxis dataKey="day" />
        <AreaChart.Tooltip />
        <AreaChart.Area dataKey="online" strokeVariant="solid" isClickable />
        <AreaChart.Area dataKey="store" strokeVariant="solid" isClickable />
      </AreaChart>
    </div>
  );
}
