"use client";

import { Treemap, type ChartConfig, type TreemapNode } from "@/registry/default/charts/treemap";

// Scenario: A team's yearly software budget with exact amounts in a list
const data: TreemapNode[] = [
  { name: "design", value: 18000 },
  { name: "hosting", value: 42000 },
  { name: "support", value: 14000 },
  { name: "analytics", value: 26000 },
];

const chartConfig = {
  hosting: { label: "Hosting", colors: { light: ["#1d4ed8"], dark: ["#3b82f6"] } },
  analytics: { label: "Analytics", colors: { light: ["#0f766e"], dark: ["#14b8a6"] } },
  design: { label: "Design", colors: { light: ["#a21caf"], dark: ["#d946ef"] } },
  support: { label: "Support", colors: { light: ["#b45309"], dark: ["#f59e0b"] } },
} satisfies ChartConfig;

const usd = (value: number) => `$${value.toLocaleString("en-US")}`;
const total = data.reduce((sum, row) => sum + (row.value ?? 0), 0);
const ranked = [...data].sort((a, b) => (b.value ?? 0) - (a.value ?? 0));

export function ExampleTableTreemap() {
  return (
    <div className="bg-background grid w-full max-w-lg gap-4 rounded-lg border p-4 text-xs">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-foreground text-sm font-medium">Software budget</span>
        <span className="text-foreground font-mono tabular-nums">{usd(total)}</span>
      </div>
      <Treemap data={data} config={chartConfig} className="h-44 w-full">
        <Treemap.Tooltip valueFormatter={usd} />
        <Treemap.Tiles radius={4} showValues={false} />
      </Treemap>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-2">
        {ranked.map((row) => (
          <div key={row.name} className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{chartConfig[row.name as keyof typeof chartConfig].label}</dt>
            <dd className="text-foreground font-mono tabular-nums">{usd(row.value ?? 0)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
