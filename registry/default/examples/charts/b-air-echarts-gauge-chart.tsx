"use client";

import { GaugeChart, type ChartConfig } from "@/registry/default/charts/gauge-chart";
import { useState } from "react";

// Scenario: Air quality at four stations on one dial
const stations = [
  { name: "Harbor", index: 38 },
  { name: "Old Town", index: 72 },
  { name: "Ring Road", index: 134 },
  { name: "Hill Park", index: 24 },
];

const BANDS = [
  { to: 50, dataKey: "good" },
  { to: 100, dataKey: "fair" },
  { to: 150, dataKey: "poor" },
  { to: 200, dataKey: "bad" },
];

const chartConfig = {
  index: { label: "Air quality", colors: { light: ["#e4e4e7"], dark: ["#3f3f46"] } },
  good: { label: "Good", colors: { light: ["#059669"], dark: ["#34d399"] } },
  fair: { label: "Fair", colors: { light: ["#84cc16"], dark: ["#a3e635"] } },
  poor: { label: "Poor", colors: { light: ["#f59e0b"], dark: ["#fbbf24"] } },
  bad: { label: "Bad", colors: { light: ["#e11d48"], dark: ["#fb7185"] } },
} satisfies ChartConfig;

export function AirGaugeChart() {
  const [name, setName] = useState("Old Town");
  const station = stations.find((row) => row.name === name) ?? stations[0];

  return (
    <div className="flex h-full w-full flex-col p-4">
      <GaugeChart value={station.index} max={200} dataKey="index" config={chartConfig} className="min-h-44 w-full flex-1">
        <GaugeChart.Arc type="semi" thickness={22} roundCap={false} />
        <GaugeChart.Bands bands={BANDS} thickness={4} />
        <GaugeChart.Center className="[&>*:first-child]:text-4xl" />
      </GaugeChart>
      <div className="mt-5 grid grid-cols-4">
        {stations.map((row) => (
          <button
            key={row.name}
            type="button"
            aria-pressed={name === row.name}
            onClick={() => setName(row.name)}
            className="text-muted-foreground aria-pressed:text-primary aria-pressed:bg-muted hover:bg-muted/50 focus-visible:ring-ring flex cursor-pointer flex-col gap-1 rounded-md px-1.5 py-2 text-start outline-none focus-visible:ring-2 motion-safe:transition-colors sm:px-4"
          >
            <span className="text-[10px] font-medium sm:text-xs">{row.name}</span>
            <span className="text-base font-semibold tracking-tight tabular-nums sm:text-xl">{row.index}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
