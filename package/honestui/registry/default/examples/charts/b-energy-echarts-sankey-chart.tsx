"use client";

import { SankeyChart, type ChartConfig } from "@/registry/default/charts/sankey-chart";

// Scenario: Where a home's electricity came from and went in one day
const flows = [
  { from: "Solar", to: "Home", kwh: 9.2 },
  { from: "Solar", to: "Car", kwh: 6.4 },
  { from: "Solar", to: "Sold", kwh: 7.1 },
  { from: "Battery", to: "Home", kwh: 5.8 },
  { from: "Grid", to: "Home", kwh: 2.3 },
  { from: "Grid", to: "Car", kwh: 3.9 },
];

const chartConfig = {
  Solar: { label: "Solar", colors: { light: ["#f97316"], dark: ["#fb923c"] } },
  Battery: { label: "Battery", colors: { light: ["#ec4899"], dark: ["#f472b6"] } },
  Grid: { label: "Grid", colors: { light: ["#a1a1aa"], dark: ["#71717a"] } },
  Home: { label: "Home", colors: { light: ["#8b5cf6"], dark: ["#a78bfa"] } },
  Car: { label: "Car", colors: { light: ["#0ea5e9"], dark: ["#38bdf8"] } },
  Sold: { label: "Sold", colors: { light: ["#10b981"], dark: ["#34d399"] } },
} satisfies ChartConfig;

const kwh = (value: number) => `${value.toFixed(1)} kWh`;

export function EnergySankeyChart() {
  return (
    <div className="flex h-full w-full flex-col p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-primary text-base font-semibold tracking-tight sm:text-lg">Home energy</span>
          <span className="text-muted-foreground text-xs">Saturday, 34.7 kWh</span>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="text-primary text-2xl font-semibold tracking-[-0.04em] tabular-nums sm:text-4xl">78%</span>
          <span className="text-muted-foreground text-xs">Self-powered</span>
        </div>
      </div>
      <SankeyChart
        data={flows}
        config={chartConfig}
        sourceKey="from"
        targetKey="to"
        valueKey="kwh"
        nodes={["Solar", "Battery", "Grid", "Home", "Car", "Sold"]}
        className="mt-4 min-h-52 w-full flex-1"
      >
        <SankeyChart.Labels />
        <SankeyChart.Tooltip variant="frosted-glass" valueFormatter={kwh} />
        <SankeyChart.Links color="gradient" opacity={0.38} curveness={0.6} />
        <SankeyChart.Nodes width={4} gap={20} radius={2} />
      </SankeyChart>
    </div>
  );
}
