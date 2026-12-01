"use client";

import { GaugeChart, type ChartConfig } from "@/registry/default/charts/gauge-chart";

// Scenario: A room temperature card on a scale that starts at 10 degrees
const chartConfig = {
  temperature: { label: "Temperature", colors: { light: ["#334155"], dark: ["#e2e8f0"] } },
  cold: { label: "Too cold", colors: { light: ["#0284c7"], dark: ["#38bdf8"] } },
  comfortable: { label: "Comfortable", colors: { light: ["#059669"], dark: ["#34d399"] } },
  warm: { label: "Too warm", colors: { light: ["#ea580c"], dark: ["#fb923c"] } },
} satisfies ChartConfig;

const degrees = (value: number) => `${value}°`;

export function ExampleCardGaugeChart() {
  return (
    <div className="bg-background grid w-full max-w-xs gap-3 rounded-lg border p-4 text-xs">
      <div className="flex items-baseline justify-between">
        <span className="text-foreground text-sm font-medium">Meeting room 4</span>
        <span className="text-muted-foreground">Updated 10:42</span>
      </div>
      <GaugeChart
        value={22.5}
        min={10} // [!code highlight]
        max={30} // [!code highlight]
        dataKey="temperature"
        config={chartConfig}
        className="h-40 w-full"
      >
        <GaugeChart.Arc type="semi" thickness={10} />
        <GaugeChart.Bands
          colorProgress={false} // [!code highlight]
          bands={[
            { to: 18, dataKey: "cold" },
            { to: 25, dataKey: "comfortable" },
            { to: 30, dataKey: "warm" },
          ]}
        />
        <GaugeChart.Center valueFormatter={degrees} />
      </GaugeChart>
      <p className="text-muted-foreground">Comfortable is 18° to 25°.</p>
    </div>
  );
}
