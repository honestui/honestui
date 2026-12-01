"use client";

import { RadarChart, type ChartConfig } from "@/registry/default/charts/radar-chart";

// Scenario: A security program's maturity against its target, in ink
const areas = [
  { area: "Govern", now: 2.8, target: 3.5 },
  { area: "Identify", now: 3.2, target: 3.5 },
  { area: "Protect", now: 3.4, target: 4 },
  { area: "Detect", now: 2.1, target: 4 },
  { area: "Respond", now: 2.9, target: 3.5 },
  { area: "Recover", now: 1.9, target: 3 },
];

const chartConfig = {
  target: { label: "Target", colors: { light: ["#a1a1aa"], dark: ["#71717a"] } },
  now: { label: "Now", colors: { light: ["#0a0a0a"], dark: ["#ffffff"] } },
} satisfies ChartConfig;

const NOW = areas.reduce((sum, row) => sum + row.now, 0) / areas.length;

const LEGEND = [
  { label: "Now", dash: undefined },
  { label: "Target", dash: "4 3" },
];

export function MaturityRadarChart() {
  return (
    <div className="relative flex h-full w-full flex-col p-4">
      <div className="flex items-start justify-between gap-4 sm:absolute sm:inset-x-4 sm:top-4">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Maturity</span>
          <span className="text-primary text-2xl font-semibold tracking-tight sm:text-3xl">
            {NOW.toFixed(1)}
            <span className="text-muted-foreground ml-1 text-sm font-light">of 5</span>
          </span>
        </div>
        <div className="flex flex-col items-end gap-1.5 pt-1">
          {LEGEND.map(({ label, dash }) => (
            <span key={label} className="text-muted-foreground flex items-center gap-2 text-xs">
              <svg className={dash ? undefined : "text-primary"} width="18" height="2" viewBox="0 0 18 2" aria-hidden>
                <line x1="0" y1="1" x2="18" y2="1" stroke="currentColor" strokeWidth="2" strokeDasharray={dash} />
              </svg>
              {label}
            </span>
          ))}
        </div>
      </div>
      <RadarChart data={areas} nameKey="area" config={chartConfig} max={5} className="min-h-60 w-full flex-1">
        <RadarChart.Grid rings={5} />
        <RadarChart.Axis />
        <RadarChart.Tooltip valueFormatter={(value) => value.toFixed(1)} />
        <RadarChart.Radar dataKey="target" variant="lines" dashed />
        <RadarChart.Radar dataKey="now" fillOpacity={0.06} dot="border" />
      </RadarChart>
    </div>
  );
}
