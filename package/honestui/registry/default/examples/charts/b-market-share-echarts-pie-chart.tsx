"use client";

import { PieChart, type ChartConfig } from "@/registry/default/charts/pie-chart";
import { cn } from "@/lib/utils";
import { useState } from "react";

// Scenario: Coffee export destinations
const SERIES = [
  { key: "skyline", label: "Europe", value: 24, swatch: "bg-[#0a0a0a] dark:bg-[#ffffff]" },
  { key: "datawell", label: "North America", value: 20, swatch: "bg-[#262626] dark:bg-[#dedede]" },
  { key: "cloudpeak", label: "East Asia", value: 18, swatch: "bg-[#3d3d3d] dark:bg-[#bebebe]" },
  { key: "taskbridge", label: "Middle East", value: 16, swatch: "bg-[#545454] dark:bg-[#a0a0a0]" },
  { key: "insightloop", label: "Oceania", value: 13, swatch: "bg-[#6b6b6b] dark:bg-[#868686]" },
  {
    key: "streamforge",
    label: "Africa",
    value: 9,
    swatch: "bg-[#7d7d7d] dark:bg-[#6f6f6f]",
  },
] as const;

const chartData = [...SERIES].reverse().map(({ key, value }) => ({
  product: key,
  value,
  share: `${value}%`,
}));

const chartConfig = {
  skyline: { label: "Europe", colors: { light: ["#0a0a0a"], dark: ["#ffffff"] } },
  datawell: { label: "North America", colors: { light: ["#262626"], dark: ["#dedede"] } },
  cloudpeak: { label: "East Asia", colors: { light: ["#3d3d3d"], dark: ["#bebebe"] } },
  taskbridge: { label: "Middle East", colors: { light: ["#545454"], dark: ["#a0a0a0"] } },
  insightloop: { label: "Oceania", colors: { light: ["#6b6b6b"], dark: ["#868686"] } },
  streamforge: { label: "Africa", colors: { light: ["#7d7d7d"], dark: ["#6f6f6f"] } },
} satisfies ChartConfig;

const TOTAL = SERIES.reduce((sum, { value }) => sum + value, 0);

export function MarketSharePieChart() {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="flex h-full w-full flex-col p-4">
      <div className="relative min-h-0 w-full flex-1">
        <PieChart
          data={chartData}
          config={chartConfig}
          dataKey="value"
          nameKey="product"
          className="h-full w-full"
          selectedSector={selected}
          onSelectionChange={(selection) => setSelected(selection?.dataKey ?? null)}
        >
          <PieChart.Tooltip />
          <PieChart.Pie
            isClickable
            innerRadius="52%"
            outerRadius="94%"
            paddingAngle={3}
            startAngle={90}
            endAngle={-270}
          >
            <PieChart.Label dataKey="share" />
          </PieChart.Pie>
        </PieChart>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0.5">
          <span className="text-primary text-sm font-semibold tracking-tight sm:text-lg">
            {TOTAL}M kg
          </span>
          <span className="text-muted-foreground text-[10px] sm:text-xs">Coffee exports</span>
        </div>
      </div>

      <div className="border-border mt-3 grid gap-x-6 gap-y-1.5 border-t pt-3 sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-3">
        {SERIES.map(({ key, label, value, swatch }) => (
          <button
            key={key}
            type="button"
            aria-pressed={selected === key}
            onClick={() => setSelected((prev) => (prev === key ? null : key))}
            className={cn(
              "flex cursor-pointer items-center gap-2 text-left text-xs transition-opacity",
              selected !== null && selected !== key && "opacity-40",
            )}
          >
            <span className={cn("size-3 shrink-0 rounded-[3px]", swatch)} />
            <span className="text-primary font-medium">{label}</span>
            <span className="text-muted-foreground">{value}M kg</span>
            <span className="text-muted-foreground/60">({value}%)</span>
          </button>
        ))}
      </div>
    </div>
  );
}
