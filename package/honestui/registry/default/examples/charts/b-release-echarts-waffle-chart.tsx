"use client";

import { WaffleChart, type ChartConfig } from "@/registry/default/charts/waffle-chart";
import { useState } from "react";

// Scenario: Test suite
const data = [
  { name: "passed", value: 186 },
  { name: "failed", value: 9 },
  { name: "skipped", value: 5 },
];

const chartConfig = {
  passed: { label: "Passed", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
  failed: { label: "Failed", colors: { light: ["#e11d48"], dark: ["#fb7185"] } },
  skipped: { label: "Skipped", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
} satisfies ChartConfig;

const total = data.reduce((sum, row) => sum + row.value, 0);
export function ReleaseWaffleChart() {
  const [share, setShare] = useState(false);
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">
            Release checks
          </span>
          <span className="text-muted-foreground text-xs">{total} tests</span>
        </div>
        <div
          role="group"
          aria-label="Summary units"
          className="bg-muted inline-flex shrink-0 gap-0.5 rounded-lg p-0.5 text-xs"
        >
          {[
            { value: false, label: "Counts" },
            { value: true, label: "Share" },
          ].map(({ value, label }) => (
            <button
              key={label}
              type="button"
              value={String(value)}
              aria-pressed={share === value}
              onClick={() => setShare(value)}
              className="text-muted-foreground hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground focus-visible:ring-ring cursor-pointer rounded-md px-2.5 py-1 font-medium tabular-nums outline-none focus-visible:ring-2 aria-pressed:shadow-xs motion-safe:transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <WaffleChart data={data} config={chartConfig} columns={20} rows={10} className="min-h-36 w-full flex-1">
        <WaffleChart.Tooltip />
        <WaffleChart.Cells gap={2} radius={2} />
      </WaffleChart>
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        {data.map(({ name, value }) => {
          const entry = chartConfig[name as keyof typeof chartConfig];
          return (
            <div key={name} className="flex items-center gap-1.5">
              <span
                aria-hidden
                className="size-2.5 rounded-[3px] bg-[var(--swatch)] dark:bg-[var(--swatch-dark)]"
                style={
                  {
                    "--swatch": entry.colors.light[0],
                    "--swatch-dark": entry.colors.dark[0],
                  } as React.CSSProperties
                }
              />
              <span className="text-muted-foreground">{entry.label}</span>
              <span className="text-primary font-medium tabular-nums" data-count={value}>
                {share ? ((value / total) * 100).toFixed(1) + "%" : value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
