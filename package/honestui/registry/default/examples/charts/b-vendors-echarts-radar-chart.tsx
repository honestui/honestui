"use client";

import { RadarChart, type ChartConfig } from "@/registry/default/charts/radar-chart";
import { cn } from "@/lib/utils";
import { useState } from "react";

// Scenario: Three vendors scored on weighted criteria
const criteria = [
  { name: "Security", weight: 30, aster: 92, borel: 78, cobalt: 85 },
  { name: "Reliability", weight: 25, aster: 88, borel: 84, cobalt: 90 },
  { name: "Support", weight: 15, aster: 64, borel: 91, cobalt: 76 },
  { name: "Integrations", weight: 15, aster: 71, borel: 86, cobalt: 58 },
  { name: "Cost", weight: 15, aster: 55, borel: 82, cobalt: 70 },
];

const SERIES = [
  { key: "aster", label: "Aster", swatch: "bg-[#2f6bff]" },
  { key: "borel", label: "Borel", swatch: "bg-[#F37A00]" },
  { key: "cobalt", label: "Cobalt", swatch: "bg-[#00a88f]" },
] as const;

const score = (key: (typeof SERIES)[number]["key"]) =>
  criteria.reduce((sum, row) => sum + (row[key] * row.weight) / 100, 0).toFixed(1);

const chartConfig = {
  aster: { label: "Aster", colors: { light: ["#2f6bff"], dark: ["#2f6bff"] } },
  borel: { label: "Borel", colors: { light: ["#F37A00"], dark: ["#F37A00"] } },
  cobalt: { label: "Cobalt", colors: { light: ["#00a88f"], dark: ["#00a88f"] } },
} satisfies ChartConfig;

export function VendorsRadarChart() {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="grid h-full w-full items-center gap-4 p-4 sm:grid-cols-[8rem_minmax(0,1fr)]">
      <div className="grid grid-cols-3 sm:grid-cols-1 sm:gap-5">
        {SERIES.map(({ key, label, swatch }) => (
          <button
            key={key}
            type="button"
            aria-pressed={selected === key}
            onClick={() => setSelected((current) => (current === key ? null : key))}
            className={cn(
              "focus-visible:ring-ring flex cursor-pointer flex-col gap-1 rounded-sm text-left transition-opacity outline-none focus-visible:ring-2",
              selected !== null && selected !== key && "opacity-40",
            )}
          >
            <span className="text-primary flex items-center gap-2 text-xs font-medium">
              <span aria-hidden className={cn("size-2 rounded-[2px]", swatch)} />
              {label}
            </span>
            <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">{score(key)}</span>
          </button>
        ))}
      </div>
      <RadarChart
        data={criteria}
        nameKey="name"
        config={chartConfig}
        max={100}
        selectedDataKey={selected}
        onSelectionChange={setSelected}
        className="h-60 w-full sm:h-68"
      >
        <RadarChart.Grid />
        <RadarChart.Axis />
        <RadarChart.Tooltip variant="frosted-glass" />
        {SERIES.map(({ key }) => (
          <RadarChart.Radar key={key} dataKey={key} fillOpacity={0.08} />
        ))}
      </RadarChart>
    </div>
  );
}
