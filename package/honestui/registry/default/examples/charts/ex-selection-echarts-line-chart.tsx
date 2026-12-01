"use client";

import { useState } from "react";
import { LineChart, type ChartConfig } from "@/registry/default/charts/line-chart";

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

function total(key: "online" | "store") {
  return data.reduce((sum, row) => sum + row[key], 0);
}

export function ExampleSelectionLineChart() {
  const [selected, setSelected] = useState<string | null>(null);
  const summary =
    selected === "online" || selected === "store"
      ? `${chartConfig[selected].label}: ${total(selected)} this week`
      : `All orders: ${total("online") + total("store")} this week`;

  return (
    <div className="flex h-full w-full flex-col gap-2 p-4">
      <p aria-live="polite" className="text-foreground m-0 text-sm font-medium">
        {summary}
      </p>
      <LineChart
        data={data}
        config={chartConfig}
        className="min-h-0 w-full flex-1"
        onSelectionChange={setSelected} // [!code highlight]
      >
        <LineChart.Grid />
        <LineChart.XAxis dataKey="day" />
        <LineChart.Legend isClickable /> {/* [!code highlight] */}
        <LineChart.Tooltip />
        <LineChart.Line dataKey="online" isClickable strokeWidth={1.5} /> {/* [!code highlight] */}
        <LineChart.Line dataKey="store" isClickable strokeWidth={1.5} /> {/* [!code highlight] */}
      </LineChart>
    </div>
  );
}
