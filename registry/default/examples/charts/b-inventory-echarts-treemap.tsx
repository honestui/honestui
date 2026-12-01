"use client";

import { Treemap, type ChartConfig, type TreemapNode } from "@/registry/default/charts/treemap";
import { cn } from "@/lib/utils";
import { useState } from "react";

// Scenario: A warehouse's stock sized by money or by floor space
const stock = [
  { name: "electronics", item: "Headphones", value: 184, space: 60 },
  { name: "electronics", item: "Keyboards", value: 96, space: 85 },
  { name: "furniture", item: "Desks", value: 142, space: 410 },
  { name: "furniture", item: "Chairs", value: 118, space: 360 },
  { name: "lighting", item: "Lamps", value: 58, space: 165 },
  { name: "lighting", item: "Bulbs", value: 41, space: 120 },
];

const MEASURES = [
  { key: "value", label: "Stock value", total: "$639k", format: (value: number) => `$${value}k` },
  { key: "space", label: "Floor space", total: "1,200 m²", format: (value: number) => `${value} m²` },
] as const;

const chartConfig = {
  electronics: { label: "Electronics", colors: { light: ["#d97706"], dark: ["#f59e0b"] } },
  furniture: { label: "Furniture", colors: { light: ["#92400e"], dark: ["#b45309"] } },
  lighting: { label: "Lighting", colors: { light: ["#78716c"], dark: ["#78716c"] } },
} satisfies ChartConfig;

export function InventoryTreemap() {
  const [measure, setMeasure] = useState<(typeof MEASURES)[number]>(MEASURES[0]);
  const data: TreemapNode[] = Object.keys(chartConfig).map((group) => ({
    name: group,
    children: stock.filter((row) => row.name === group).map((row) => ({ name: row.item, value: row[measure.key] })),
  }));

  return (
    <div className="grid h-full w-full gap-5 p-4 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-8">
      <div role="group" aria-label="Size tiles by" className="flex gap-8 sm:flex-col sm:justify-center">
        {MEASURES.map((option) => (
          <button
            key={option.key}
            type="button"
            aria-pressed={measure.key === option.key}
            onClick={() => setMeasure(option)}
            className={cn(
              "focus-visible:ring-ring flex cursor-pointer flex-col gap-1 rounded-sm text-left transition-opacity outline-none focus-visible:ring-2",
              measure.key !== option.key && "opacity-40 hover:opacity-70",
            )}
          >
            <span className="text-muted-foreground text-xs">{option.label}</span>
            <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums">{option.total}</span>
          </button>
        ))}
      </div>
      <Treemap data={data} config={chartConfig} className="h-64 w-full sm:h-full sm:min-h-64">
        <Treemap.Tooltip valueFormatter={measure.format} />
        <Treemap.Tiles radius={6} gap={3} showParentLabels={false} valueFormatter={measure.format} />
      </Treemap>
    </div>
  );
}
