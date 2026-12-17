"use client";

import { RangeBarChart, type ChartConfig } from "@/registry/default/charts/range-bar-chart";
import { useState } from "react";

// Scenario: Nightly room rates
const data = [
  { name: "Single", low: 79, high: 140, marker: 92 },
  { name: "Double", low: 100, high: 190, marker: 142 },
  { name: "Twin", low: 115, high: 210, marker: 169 },
  { name: "Studio", low: 156, high: 240, marker: 182 },
  { name: "Suite", low: 190, high: 320, marker: 238 },
];

const chartConfig = {
  range: { label: "Rates", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
} satisfies ChartConfig;

export function RoomsRangeBarChart() {
  const [marker, setMarker] = useState(true);
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Nightly rates</span>
          <span className="text-muted-foreground text-xs">USD per room</span>
        </div>
        <div
          role="group"
          aria-label="Rate markers"
          className="bg-muted inline-flex shrink-0 gap-0.5 rounded-lg p-0.5 text-xs"
        >
          {[
            { value: true, label: "Usual rate" },
            { value: false, label: "Range only" },
          ].map(({ value, label }) => (
            <button
              key={label}
              type="button"
              value={String(value)}
              aria-pressed={marker === value}
              onClick={() => setMarker(value)}
              className="text-muted-foreground hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground focus-visible:ring-ring cursor-pointer rounded-md px-2.5 py-1 font-medium tabular-nums outline-none focus-visible:ring-2 aria-pressed:shadow-xs motion-safe:transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <RangeBarChart data={data} config={chartConfig} min={50} max={350} className="min-h-48 w-full flex-1">
        <RangeBarChart.Grid />
        <RangeBarChart.XAxis tickFormatter={(value) => `$${value}`} />
        <RangeBarChart.YAxis />
        <RangeBarChart.Tooltip valueFormatter={(value) => `$${value}`} />
        <RangeBarChart.Bars showMarker={marker} markerLabel="Usual rate" variant="soft" radius={3} />
      </RangeBarChart>
    </div>
  );
}
