"use client";

import { GaugeChart, type ChartConfig } from "@/registry/default/charts/gauge-chart";

// Scenario: Seats used on a plan, in each arc shape
const chartConfig = {
  seats: { label: "Seats used", colors: { light: ["#7c3aed"], dark: ["#a78bfa"] } },
} satisfies ChartConfig;

const types = [
  { type: "semi", name: "Half circle" },
  { type: "arc", name: "Three-quarter" },
  { type: "full", name: "Full ring" },
] as const;

export function ExampleTypesGaugeChart() {
  return (
    <div className="grid w-full grid-cols-1 gap-6 p-4 text-xs sm:grid-cols-3">
      {types.map(({ type, name }) => (
        <div key={type} className="grid gap-2 text-center">
          <GaugeChart
            value={34}
            max={50}
            dataKey="seats"
            config={chartConfig}
            className="h-40 w-full"
            ariaLabel={`Seats used: 34 of 50, ${name.toLowerCase()} gauge`}
          >
            <GaugeChart.Arc type={type} thickness={10} /> {/* [!code highlight] */}
            <GaugeChart.Center />
          </GaugeChart>
          <span className="text-muted-foreground">{name}</span>
        </div>
      ))}
    </div>
  );
}
