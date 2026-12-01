"use client";

import { Treemap, type ChartConfig, type TreemapNode } from "@/registry/default/charts/treemap";

// Scenario: An investment portfolio as soft rounded tiles
const data: TreemapNode[] = [
  { name: "world", value: 86400 },
  { name: "small", value: 31200 },
  { name: "bonds", value: 28900 },
  { name: "emerging", value: 22600 },
  { name: "property", value: 18200 },
  { name: "cash", value: 11300 },
];

const chartConfig = {
  world: { label: "World", colors: { light: ["#4338ca"], dark: ["#6366f1"] } },
  small: { label: "Small caps", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
  bonds: { label: "Bonds", colors: { light: ["#0284c7"], dark: ["#0284c7"] } },
  emerging: { label: "Emerging", colors: { light: ["#c026d3"], dark: ["#c026d3"] } },
  property: { label: "Gold", colors: { light: ["#0d9488"], dark: ["#0d9488"] } },
  cash: { label: "Cash", colors: { light: ["#64748b"], dark: ["#64748b"] } },
} satisfies ChartConfig;

const usd = (value: number) => `$${value.toLocaleString("en-US")}`;
const TOTAL = data.reduce((sum, { value }) => sum + (value ?? 0), 0);
const share = (value: number) => `${Math.round((value / TOTAL) * 100)}%`;

export function PortfolioTreemap() {
  return (
    <div className="flex h-full w-full flex-col p-4">
      <div className="flex items-end justify-between gap-4">
        <span className="text-primary text-2xl leading-none font-semibold tracking-tight tabular-nums sm:text-4xl">{usd(TOTAL)}</span>
        <span className="text-xs font-medium text-emerald-600 dark:text-emerald-500">+7.4% this year</span>
      </div>
      <Treemap data={data} config={chartConfig} className="mt-5 min-h-52 w-full flex-1">
        <Treemap.Tooltip variant="frosted-glass" valueFormatter={usd} />
        <Treemap.Tiles radius={12} gap={5} valueFormatter={share} />
      </Treemap>
    </div>
  );
}
