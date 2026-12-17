"use client";

import { ChoroplethMap, type ChartConfig } from "@/registry/default/charts/choropleth-map";
import { useState } from "react";

// Scenario: Service coverage
const data = [
  { name: "AL", value: 57 },
  { name: "AK", value: 41 },
  { name: "AZ", value: 78 },
  { name: "AR", value: 58 },
  { name: "CA", value: 91 },
  { name: "CO", value: 87 },
  { name: "CT", value: 82 },
  { name: "DE", value: 66 },
  { name: "DC", value: 84 },
  { name: "FL", value: 75 },
  { name: "GA", value: 82 },
  { name: "HI", value: 51 },
  { name: "ID", value: 61 },
  { name: "IL", value: 90 },
  { name: "IN", value: 78 },
  { name: "IA", value: 69 },
  { name: "KS", value: 53 },
  { name: "KY", value: 72 },
  { name: "LA", value: 48 },
  { name: "ME", value: 66 },
  { name: "MD", value: 84 },
  { name: "MA", value: 94 },
  { name: "MI", value: 74 },
  { name: "MN", value: 81 },
  { name: "MS", value: 38 },
  { name: "MO", value: 68 },
  { name: "MT", value: 36 },
  { name: "NE", value: 54 },
  { name: "NV", value: 72 },
  { name: "NH", value: 83 },
  { name: "NJ", value: 93 },
  { name: "NM", value: 47 },
  { name: "NY", value: 87 },
  { name: "NC", value: 79 },
  { name: "ND", value: 48 },
  { name: "OH", value: 85 },
  { name: "OK", value: 61 },
  { name: "OR", value: 83 },
  { name: "PA", value: 86 },
  { name: "RI", value: 77 },
  { name: "SC", value: 65 },
  { name: "SD", value: 45 },
  { name: "TN", value: 74 },
  { name: "TX", value: 81 },
  { name: "UT", value: 88 },
  { name: "VT", value: 60 },
  { name: "VA", value: 82 },
  { name: "WA", value: 92 },
  { name: "WV", value: 49 },
  { name: "WI", value: 83 },
  { name: "WY", value: 40 },
];

const chartConfig = {
  value: {
    label: "Households served",
    colors: {
      light: ["#d1fae5", "#6ee7b7", "#10b981", "#047857", "#064e3b"],
      dark: ["#022c22", "#065f46", "#059669", "#34d399", "#a7f3d0"],
    },
  },
} satisfies ChartConfig;

export function CoverageChoroplethMap() {
  const [codes, setCodes] = useState(false);
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Households served</span>
          <span className="text-muted-foreground text-xs">Share in each state</span>
        </div>
        <div
          role="group"
          aria-label="State labels"
          className="bg-muted inline-flex shrink-0 gap-0.5 rounded-lg p-0.5 text-xs"
        >
          {[
            { value: false, label: "Map" },
            { value: true, label: "Codes" },
          ].map(({ value, label }) => (
            <button
              key={label}
              type="button"
              value={String(value)}
              aria-pressed={codes === value}
              onClick={() => setCodes(value)}
              className="text-muted-foreground hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground focus-visible:ring-ring cursor-pointer rounded-md px-2.5 py-1 font-medium tabular-nums outline-none focus-visible:ring-2 aria-pressed:shadow-xs motion-safe:transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <ChoroplethMap data={data} config={chartConfig} min={0} max={100} className="min-h-52 w-full flex-1">
        <ChoroplethMap.Legend />
        <ChoroplethMap.Tooltip valueFormatter={(value) => `${value}%`} />
        <ChoroplethMap.Regions showLabels={codes} roam />
      </ChoroplethMap>
    </div>
  );
}
