"use client";

import { Tracker, type ChartConfig } from "@/registry/default/charts/tracker";

// Scenario: Two weeks of a daily habit at three sizes
const pattern = ["done", "done", "missed", "done", "done", "done", "partial", "done", "done", "done", "missed", "done", "done", "done"];
const data = pattern.map((status, index) => ({ day: `Day ${index + 1}`, status }));

const chartConfig = {
  done: { label: "Done", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
  partial: { label: "Partly done", colors: { light: ["#d97706"], dark: ["#fbbf24"] } },
  missed: { label: "Missed", colors: { light: ["#e11d48"], dark: ["#fb7185"] } },
} satisfies ChartConfig;

const sizes = [
  { name: "Compact", height: 10, gap: 2, radius: 1 },
  { name: "Default", height: 32, gap: 2, radius: 2 },
  { name: "Rounded", height: 20, gap: 6, radius: 999 },
];

export function ExampleTrackerSize() {
  return (
    <div className="grid w-full max-w-md gap-5 text-xs">
      {sizes.map((size, index) => (
        <div key={size.name} className="grid grid-cols-[5rem_1fr] items-start gap-4">
          <span className="text-muted-foreground">{size.name}</span>
          <Tracker
            data={data}
            config={chartConfig}
            statusKey="status"
            labelKey="day"
            height={size.height} // [!code highlight]
            gap={size.gap} // [!code highlight]
            radius={size.radius} // [!code highlight]
            showLegend={index === sizes.length - 1}
            ariaLabel={`Daily habit, ${size.name.toLowerCase()} blocks`}
          />
        </div>
      ))}
    </div>
  );
}
