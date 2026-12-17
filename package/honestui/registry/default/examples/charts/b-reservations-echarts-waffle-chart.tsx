"use client";

import { WaffleChart, type ChartConfig } from "@/registry/default/charts/waffle-chart";

// Scenario: Dinner reservations
const data = [
  { name: "booked", value: 41 },
  { name: "held", value: 7 },
  { name: "available", value: 12 },
];

const chartConfig = {
  booked: { label: "Booked", colors: { light: ["#059669"], dark: ["#10b981"] } },
  held: { label: "On hold", colors: { light: ["#d97706"], dark: ["#f59e0b"] } },
  available: { label: "Open", colors: { light: ["#d4d4d8"], dark: ["#52525b"] } },
} satisfies ChartConfig;

const total = data.reduce((sum, row) => sum + row.value, 0);
const available = data.find((row) => row.name === "available")?.value ?? 0;
export function ReservationsWaffleChart() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Open seats</span>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
              {available}
            </span>
            <span className="text-muted-foreground text-xs">of {total}</span>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Friday</span>
          <span className="text-muted-foreground text-xs">7 pm service</span>
        </div>
      </div>
      <WaffleChart data={data} config={chartConfig} columns={10} rows={6} className="min-h-48 w-full flex-1">
        <WaffleChart.Legend variant="circle" />
        <WaffleChart.Tooltip />
        <WaffleChart.Cells shape="circle" gap={5} />
      </WaffleChart>
    </div>
  );
}
