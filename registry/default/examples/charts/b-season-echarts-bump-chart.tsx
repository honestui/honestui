"use client";

import { BumpChart, type ChartConfig } from "@/registry/default/charts/bump-chart";

// Scenario: League standings
const data = [
  { period: "R1", rook: 4, kite: 2, finch: 1, swift: 3 },
  { period: "R2", rook: 3, kite: 1, finch: 2, swift: 4 },
  { period: "R3", rook: 2, kite: 1, finch: 3, swift: 4 },
  { period: "R4", rook: 3, kite: 2, finch: 4, swift: 1 },
  { period: "R5", rook: 1, kite: 3, finch: 4, swift: 2 },
  { period: "R6", rook: 1, kite: 4, finch: 3, swift: 2 },
];

const chartConfig = {
  rook: { label: "Rooks", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  kite: { label: "Kites", colors: { light: ["#d97706"], dark: ["#f59e0b"] } },
  finch: { label: "Finches", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
  swift: { label: "Swifts", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
} satisfies ChartConfig;

const keys = Object.keys(chartConfig) as (keyof typeof chartConfig)[];
const order = keys
  .map((key) => ({
    key,
    rank: data[data.length - 1][key],
    change: data[0][key] - data[data.length - 1][key],
  }))
  .sort((a, b) => a.rank - b.rank);
export function SeasonBumpChart() {
  return (
    <div className="grid h-full w-full min-w-0 items-center gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_11rem] sm:gap-8">
      <BumpChart
        data={data}
        config={chartConfig}
        xDataKey="period"
        className="h-44 min-w-0 w-full sm:h-full sm:min-h-56"
      >
        <BumpChart.Grid />
        <BumpChart.XAxis />
        <BumpChart.YAxis />
        <BumpChart.Tooltip />
        <BumpChart.Line dataKey="rook" curveType="smooth" dotSize={8} />
        <BumpChart.Line dataKey="kite" curveType="smooth" dotSize={8} />
        <BumpChart.Line dataKey="finch" curveType="smooth" dotSize={8} />
        <BumpChart.Line dataKey="swift" curveType="smooth" dotSize={8} />
      </BumpChart>
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Round 6</span>
          <span className="text-muted-foreground text-xs">Δ rank</span>
        </div>
        <ol className="grid grid-cols-2 gap-x-5 gap-y-2 text-xs sm:grid-cols-1">
          {order.map(({ key, rank, change }) => (
            <li key={key} className="flex items-center gap-2 tabular-nums">
              <span className="text-muted-foreground">{rank}</span>
              <span
                aria-hidden
                className="size-2.5 rounded-[3px] bg-[var(--swatch)] dark:bg-[var(--swatch-dark)]"
                style={
                  {
                    "--swatch": chartConfig[key].colors.light[0],
                    "--swatch-dark": chartConfig[key].colors.dark[0],
                  } as React.CSSProperties
                }
              />
              <span className="text-primary font-medium">{chartConfig[key].label}</span>
              <span className="text-muted-foreground ms-auto">
                {change > 0 ? "+" : ""}
                {change}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
