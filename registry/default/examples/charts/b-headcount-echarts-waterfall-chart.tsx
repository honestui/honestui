"use client";

import { WaterfallChart, type ChartConfig } from "@/registry/default/charts/waterfall-chart";

// Scenario: How a department's headcount changed over the year
const data = [
  { step: "Jan", people: 84, isTotal: true },
  { step: "Hired", people: 26 },
  { step: "Moved in", people: 9 },
  { step: "Moved out", people: -6 },
  { step: "Left", people: -11 },
  { step: "Nov", isTotal: true },
];

const chartConfig = {
  increase: { label: "Joined", colors: { light: ["#2dd4bf"], dark: ["#2dd4bf"] } },
  decrease: { label: "Left", colors: { light: ["#fb923c"], dark: ["#fb923c"] } },
  total: { label: "Headcount", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
} satisfies ChartConfig;

const NOW = data.reduce((sum, { people }) => sum + (people ?? 0), 0);
const STATS = [
  { label: "Joined", value: 35, swatch: "bg-[#2dd4bf]" },
  { label: "Left", value: 17, swatch: "bg-[#fb923c]" },
];

export function HeadcountWaterfallChart() {
  return (
    <div className="flex h-full w-full flex-col p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Engineering</span>
          <div className="flex items-baseline gap-2">
            <span className="text-primary text-2xl font-semibold tracking-tight sm:text-3xl">{NOW}</span>
            <span className="text-muted-foreground text-sm">people</span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5 pt-1">
          {STATS.map(({ label, value, swatch }) => (
            <span key={label} className="text-muted-foreground flex items-center gap-2 text-xs">
              <span aria-hidden className={`size-2.5 rounded-[3px] ${swatch}`} />
              {label}
              <span className="text-primary w-5 text-right font-medium tabular-nums">{value}</span>
            </span>
          ))}
        </div>
      </div>
      <WaterfallChart
        data={data}
        config={chartConfig}
        xDataKey="step"
        valueDataKey="people"
        totalDataKey="isTotal"
        className="mt-3 min-h-48 w-full flex-1"
      >
        <WaterfallChart.Grid />
        <WaterfallChart.XAxis hideDots />
        <WaterfallChart.Tooltip variant="frosted-glass" />
        <WaterfallChart.Bars radius={10} width={0.5} connectors={false} />
      </WaterfallChart>
    </div>
  );
}
