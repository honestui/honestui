"use client";

import { Sparkline, type ChartConfig } from "@/registry/default/charts/sparkline";

// Scenario: One week of seats sold, drawn with each line shape
const data = [24, 24, 31, 28, 36, 33, 42].map((seats, index) => ({ day: `Day ${index + 1}`, seats }));

const chartConfig = {
  seats: { label: "Seats sold", colors: { light: ["#7c3aed"], dark: ["#a78bfa"] } },
} satisfies ChartConfig;

const curves = [
  { curve: "linear", name: "Straight" },
  { curve: "smooth", name: "Smooth" },
  { curve: "step", name: "Stepped" },
] as const;

export function ExampleSparklineCurves() {
  return (
    <div className="grid w-full max-w-md gap-4 text-xs">
      {curves.map(({ curve, name }) => (
        <div key={curve} className="flex items-center gap-6">
          <span className="text-muted-foreground w-14">{name}</span>
          <Sparkline
            data={data}
            config={chartConfig}
            dataKey="seats"
            xDataKey="day"
            curve={curve} // [!code highlight]
            strokeWidth={1.5}
            className="h-10 flex-1"
          >
            <Sparkline.Tooltip />
          </Sparkline>
        </div>
      ))}
    </div>
  );
}
