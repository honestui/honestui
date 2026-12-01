"use client";

import { PieChart, type ChartConfig } from "@/registry/default/charts/pie-chart";
import { cn } from "@/lib/utils";

// Scenario: Museum funding mix
const chartData = [
  {
    channel: "direct",
    label: "Admissions",
    value: 52400,
    swatch: "bg-[#7c3aed] dark:bg-[#a78bfa]",
  },
  {
    channel: "marketplace",
    label: "Memberships",
    value: 38900,
    swatch: "bg-[#4f46e5] dark:bg-[#818cf8]",
  },
  {
    channel: "wholesale",
    label: "Grants",
    value: 24150,
    swatch: "bg-[#0284c7] dark:bg-[#38bdf8]",
  },
  {
    channel: "affiliate",
    label: "Donations",
    value: 16300,
    swatch: "bg-[#059669] dark:bg-[#34d399]",
  },
];

const chartConfig = {
  direct: {
    label: "Admissions",
    colors: { light: ["#7c3aed", "#a855f7"], dark: ["#a78bfa", "#c4b5fd"] },
  },
  marketplace: {
    label: "Memberships",
    colors: { light: ["#4f46e5", "#6366f1"], dark: ["#818cf8", "#a5b4fc"] },
  },
  wholesale: {
    label: "Grants",
    colors: { light: ["#0284c7", "#0ea5e9"], dark: ["#38bdf8", "#7dd3fc"] },
  },
  affiliate: {
    label: "Donations",
    colors: { light: ["#059669", "#10b981"], dark: ["#34d399", "#6ee7b7"] },
  },
} satisfies ChartConfig;

const TOTAL = chartData.reduce((sum, { value }) => sum + value, 0);

const money = (value: number) => value.toLocaleString("en-US");

export function RevenueMixPieChart() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-4 sm:flex-row sm:gap-6">
      <div className="relative aspect-square w-44 shrink-0 sm:w-[40%] sm:max-w-72">
        <PieChart
          data={chartData}
          config={chartConfig}
          dataKey="value"
          nameKey="channel"
          className="h-full w-full"
        >
          <PieChart.Tooltip />
          <PieChart.Pie
            innerRadius="62%"
            outerRadius="92%"
            paddingAngle={6}
            cornerRadius={12}
            startAngle={90}
            endAngle={-270}
          />
        </PieChart>

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="border-border flex aspect-square w-[56%] flex-col items-center justify-center rounded-full border border-dashed">
            <span className="text-primary text-sm leading-none font-semibold tracking-tight sm:text-xl">
              ${money(TOTAL)}
            </span>
            <span className="text-muted-foreground mt-1 text-[10px] sm:text-xs">Annual funding</span>
          </div>
        </div>
      </div>

      <div className="flex w-full min-w-0 flex-col justify-center sm:min-h-0 sm:w-auto sm:flex-1">
        {chartData.map(({ channel, label, value, swatch }) => (
          <div key={channel} className="flex items-center gap-2 py-1.5 sm:py-2">
            <span className={cn("size-2.5 shrink-0 rounded-[3px]", swatch)} />
            <span className="text-muted-foreground truncate text-xs">{label}</span>
            <span className="text-primary ml-auto text-xs font-semibold">${money(value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
