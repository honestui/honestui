"use client";

import { PieChart, type ChartConfig } from "@/registry/default/charts/pie-chart";
import { cn } from "@/lib/utils";
import { useState } from "react";

// Scenario: Coffee export destinations
const destinations = [
  { region: "Europe", volume: 24, light: "#312e81", dark: "#c7d2fe" },
  { region: "North America", volume: 20, light: "#4f46e5", dark: "#a5b4fc" },
  { region: "East Asia", volume: 18, light: "#818cf8", dark: "#818cf8" },
  { region: "Middle East", volume: 16, light: "#0f766e", dark: "#2dd4bf" },
  { region: "Oceania", volume: 13, light: "#14b8a6", dark: "#14b8a6" },
  { region: "Africa", volume: 9, light: "#99f6e4", dark: "#0f766e" },
];

const chartConfig: ChartConfig = Object.fromEntries(
  destinations.map(({ region, light, dark }) => [region, { label: region, colors: { light: [light], dark: [dark] } }]),
);
const total = destinations.reduce((sum, { volume }) => sum + volume, 0);

export function MarketSharePieChart() {
  const [selected, setSelected] = useState<string | null>(null);
  const active = destinations.find(({ region }) => region === selected);

  return (
    <div className="@container grid h-full min-h-[21rem] w-full grid-rows-[minmax(9rem,1fr)_auto] gap-3 p-4 sm:min-h-64 sm:grid-cols-[1fr_1.1fr] sm:grid-rows-1 sm:gap-6">
      <div className="relative min-h-0 w-full">
        <PieChart
          data={destinations}
          config={chartConfig}
          dataKey="volume"
          nameKey="region"
          className="h-full w-full"
          selectedSector={selected}
          onSelectionChange={(selection) => setSelected(selection?.dataKey ?? null)}
        >
          <PieChart.Tooltip />
          <PieChart.Pie
            isClickable
            innerRadius="73%"
            outerRadius="94%"
            paddingAngle={2}
            cornerRadius={4}
            startAngle={90}
            endAngle={-270}
          />
        </PieChart>

        <div aria-live="polite" className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1">
          <span className="text-primary text-xl leading-6 font-semibold tracking-tight tabular-nums sm:text-2xl">
            {active?.volume ?? total}M kg
          </span>
          <span className="text-muted-foreground text-[10px] sm:text-xs">{active?.region ?? "Coffee exports"}</span>
        </div>
      </div>

      <div role="group" aria-label="Coffee export destinations" className="grid content-center gap-0.5 text-xs">
        {destinations.map(({ region, volume, light, dark }) => (
          <button
            key={region}
            type="button"
            aria-pressed={selected === region}
            onClick={() => setSelected((prev) => (prev === region ? null : region))}
            className={cn(
              "hover:bg-muted/60 focus-visible:ring-ring flex min-h-6 cursor-pointer items-center gap-2 rounded-md px-2 text-start outline-none focus-visible:ring-2 motion-safe:transition-colors sm:min-h-8",
              selected === region && "bg-muted",
            )}
          >
            <span className="size-2.5 shrink-0 rounded-[3px] dark:hidden" style={{ backgroundColor: light }} />
            <span className="hidden size-2.5 shrink-0 rounded-[3px] dark:block" style={{ backgroundColor: dark }} />
            <span className="text-primary font-medium">{region}</span>
            <span className="text-primary ms-auto tabular-nums">{volume}M kg</span>
            <span className="text-muted-foreground w-8 text-end tabular-nums">{total ? Math.round(volume / total * 100) : 0}%</span>
          </button>
        ))}
      </div>
    </div>
  );
}
