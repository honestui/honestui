"use client";

import { Histogram, type ChartConfig } from "@/registry/default/charts/histogram";
import { useState } from "react";

// Scenario: API latency distribution
const data = [
  33, 34, 41, 47, 50, 52, 58, 59, 60, 61, 65, 68, 69, 69, 70, 73, 74, 75, 75, 76, 77, 78, 79, 80, 80, 81, 82, 83,
  84, 85, 86, 87, 88, 88, 90, 91, 92, 94, 96, 99, 100, 101, 104, 105, 108, 112, 113, 115, 118, 120, 121, 125, 126,
  128, 130, 133, 135, 139, 141, 142, 148, 151, 153, 158, 163, 169, 171, 181, 184, 193, 205, 217, 220, 234, 240,
  253, 267, 283, 305, 318, 367, 395, 440, 482,
];

const chartConfig = {
  count: { label: "Requests", colors: { light: ["#4f46e5"], dark: ["#818cf8"] } },
} satisfies ChartConfig;

const sorted = [...data].sort((a, b) => a - b);
const p95 = sorted[Math.ceil(sorted.length * 0.95) - 1];
export function LatencyHistogram() {
  const [width, setWidth] = useState(25);
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">P95 response time</span>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
              {p95} ms
            </span>
            <span className="text-muted-foreground text-xs">{data.length} requests</span>
          </div>
        </div>
        <div
          role="group"
          aria-label="Bucket width"
          className="bg-muted inline-flex shrink-0 gap-0.5 rounded-lg p-0.5 text-xs"
        >
          {[
            { value: 25, label: "25 ms" },
            { value: 50, label: "50 ms" },
            { value: 100, label: "100 ms" },
          ].map(({ value, label }) => (
            <button
              key={label}
              type="button"
              value={String(value)}
              aria-pressed={width === value}
              onClick={() => setWidth(value)}
              className="text-muted-foreground hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground focus-visible:ring-ring cursor-pointer rounded-md px-2.5 py-1 font-medium tabular-nums outline-none focus-visible:ring-2 aria-pressed:shadow-xs motion-safe:transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <Histogram data={data} config={chartConfig} binWidth={width} className="min-h-48 w-full flex-1">
        <Histogram.Grid />
        <Histogram.XAxis tickFormatter={(value) => `${value} ms`} />
        <Histogram.YAxis />
        <Histogram.Tooltip variant="frosted-glass" />
        <Histogram.Bars gap={2} />
      </Histogram>
    </div>
  );
}
