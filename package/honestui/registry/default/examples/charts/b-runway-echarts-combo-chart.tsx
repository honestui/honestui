"use client";

import { ComboChart, type ChartConfig } from "@/registry/default/charts/combo-chart";

// Scenario: Money in above the line, money out below it, and the net between them
const data = [
  { month: "Jan", income: 118, costs: 176 },
  { month: "Feb", income: 124, costs: 182 },
  { month: "Mar", income: 131, costs: 179 },
  { month: "Apr", income: 129, costs: 191 },
  { month: "May", income: 142, costs: 188 },
  { month: "Jun", income: 151, costs: 194 },
  { month: "Jul", income: 168, costs: 189 },
  { month: "Aug", income: 180, costs: 187 },
  { month: "Sep", income: 196, costs: 183 },
  { month: "Oct", income: 211, costs: 186 },
].map(({ month, income, costs }) => ({ month, income, costs: -costs, net: income - costs }));

const chartConfig = {
  income: { label: "Money in", colors: { light: ["#059669"], dark: ["#34d399"] } },
  costs: { label: "Money out", colors: { light: ["#d4d4d8"], dark: ["#3f3f46"] } },
  net: { label: "Net", colors: { light: ["#0a0a0a"], dark: ["#ffffff"] } },
} satisfies ChartConfig;

const NET = data[data.length - 1].net;
const LEGEND = [
  { label: "In", swatch: "bg-[#059669] dark:bg-[#34d399]" },
  { label: "Out", swatch: "bg-[#d4d4d8] dark:bg-[#3f3f46]" },
  { label: "Net", swatch: "bg-primary" },
];

export function RunwayComboChart() {
  return (
    <div className="flex h-full w-full flex-col p-4">
      <span className="text-primary text-sm font-semibold tracking-tight">Cash flow</span>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <div className="flex items-baseline gap-2">
          <span className="text-primary text-2xl font-semibold tracking-tight sm:text-3xl">+${NET}k</span>
          <span className="text-muted-foreground text-xs">in October</span>
        </div>
        <div className="text-muted-foreground flex items-center gap-3 text-xs">
          {LEGEND.map(({ label, swatch }) => (
            <span key={label} className="flex items-center gap-1.5">
              <span aria-hidden className={`size-2.5 rounded-full ${swatch}`} />
              {label}
            </span>
          ))}
        </div>
      </div>
      <ComboChart
        data={data}
        config={chartConfig}
        xDataKey="month"
        stackType="stacked"
        barRadius={4}
        curveType="linear"
        className="mt-3 min-h-44 w-full flex-1"
      >
        <ComboChart.XAxis hideDots />
        <ComboChart.Tooltip valueFormatter={(value) => `${value < 0 ? "−" : ""}$${Math.abs(value)}k`} />
        <ComboChart.Bar dataKey="income" />
        <ComboChart.Bar dataKey="costs" />
        <ComboChart.Line dataKey="net" strokeWidth={1.5}>
          <ComboChart.Dot variant="border" />
        </ComboChart.Line>
      </ComboChart>
    </div>
  );
}
