"use client";

import { ComboChart, type ChartConfig } from "@/registry/default/charts/combo-chart";

// Scenario: Weekly releases and how many of them needed a fix
const data = [
  { week: "36", releases: 31, fixes: 4 },
  { week: "37", releases: 28, fixes: 3 },
  { week: "38", releases: 36, fixes: 5 },
  { week: "39", releases: 34, fixes: 6 },
  { week: "40", releases: 41, fixes: 8 },
  { week: "41", releases: 38, fixes: 6 },
  { week: "42", releases: 44, fixes: 5 },
  { week: "43", releases: 42, fixes: 4 },
  { week: "44", releases: 47, fixes: 4 },
  { week: "45", releases: 45, fixes: 3 },
  { week: "46", releases: 51, fixes: 4 },
  { week: "47", releases: 54, fixes: 3 },
].map((row) => ({ ...row, rate: Math.round((row.fixes / row.releases) * 1000) / 10 }));

const chartConfig = {
  releases: { label: "Releases", colors: { light: ["#e4e4e7"], dark: ["#3f3f46"] } },
  rate: { label: "Failure rate", colors: { light: ["#7c3aed"], dark: ["#a78bfa"] } },
} satisfies ChartConfig;

const LATEST = data[data.length - 1];

export function DeliveryComboChart() {
  return (
    <div className="flex h-full w-full flex-col p-4">
      <div className="flex items-start justify-between gap-5">
        <div>
          <p className="text-primary text-base font-semibold tracking-tight sm:text-lg">Faster and steadier</p>
          <p className="text-muted-foreground mt-0.5 text-xs">Releases by week</p>
        </div>
        <div className="grid shrink-0 grid-cols-2 gap-4 text-right sm:gap-6">
          <div>
            <p className="text-muted-foreground text-[10px] tracking-wide uppercase">Releases</p>
            <p className="text-primary text-lg font-semibold tabular-nums">{LATEST.releases}</p>
          </div>
          <div>
            <p className="text-[10px] tracking-wide text-violet-600 uppercase dark:text-violet-400">Failed</p>
            <p className="text-primary text-lg font-semibold tabular-nums">{LATEST.rate}%</p>
          </div>
        </div>
      </div>
      <ComboChart data={data} config={chartConfig} xDataKey="week" barRadius={6} curveType="linear" className="mt-4 min-h-44 w-full flex-1">
        <ComboChart.XAxis hideDots />
        <ComboChart.YAxis yAxisId="left" min={0} max={60} hideDots tickFormatter={() => ""} />
        <ComboChart.YAxis yAxisId="right" min={0} max={24} hideDots tickFormatter={() => ""} />
        <ComboChart.Tooltip valueFormatter={(value, key) => (key === "rate" ? `${value}%` : `${value}`)} />
        <ComboChart.Bar dataKey="releases" />
        <ComboChart.Line dataKey="rate" yAxisId="right" strokeWidth={2}>
          <ComboChart.Dot variant="colored-border" />
        </ComboChart.Line>
      </ComboChart>
    </div>
  );
}
