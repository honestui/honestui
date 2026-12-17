"use client";

import { BumpChart, type ChartConfig } from "@/registry/default/charts/bump-chart";
import { useState } from "react";

// Scenario: Acquisition channels
const data = [
  { period: "Mar", search: 1, direct: 2, social: 4, email: 3 },
  { period: "Apr", search: 1, direct: 3, social: 4, email: 2 },
  { period: "May", search: 2, direct: 4, social: 3, email: 1 },
  { period: "Jun", search: 1, direct: 3, social: 2, email: 4 },
  { period: "Jul", search: 2, direct: 3, social: 1, email: 4 },
  { period: "Aug", search: 2, direct: 4, social: 1, email: 3 },
];

const chartConfig = {
  search: { label: "Search", colors: { light: ["#475569"], dark: ["#94a3b8"] } },
  direct: { label: "Direct", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
  social: { label: "Social", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  email: { label: "Email", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
} satisfies ChartConfig;

export function TrafficBumpChart() {
  const [smooth, setSmooth] = useState(true);
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Traffic rank</span>
          <span className="text-muted-foreground text-xs">Monthly visits</span>
        </div>
        <div
          role="group"
          aria-label="Line style"
          className="bg-muted inline-flex shrink-0 gap-0.5 rounded-lg p-0.5 text-xs"
        >
          {[
            { value: false, label: "Straight" },
            { value: true, label: "Curved" },
          ].map(({ value, label }) => (
            <button
              key={label}
              type="button"
              value={String(value)}
              aria-pressed={smooth === value}
              onClick={() => setSmooth(value)}
              className="text-muted-foreground hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground focus-visible:ring-ring cursor-pointer rounded-md px-2.5 py-1 font-medium tabular-nums outline-none focus-visible:ring-2 aria-pressed:shadow-xs motion-safe:transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <BumpChart data={data} config={chartConfig} xDataKey="period" className="min-h-48 w-full flex-1">
        <BumpChart.Grid />
        <BumpChart.XAxis />
        <BumpChart.YAxis />
        <BumpChart.Legend />
        <BumpChart.Tooltip />
        <BumpChart.Line dataKey="search" curveType={smooth ? "smooth" : "linear"} dotSize={8} />
        <BumpChart.Line dataKey="direct" curveType={smooth ? "smooth" : "linear"} dotSize={8} />
        <BumpChart.Line dataKey="social" curveType={smooth ? "smooth" : "linear"} dotSize={8} />
        <BumpChart.Line dataKey="email" curveType={smooth ? "smooth" : "linear"} dotSize={8} />
      </BumpChart>
    </div>
  );
}
