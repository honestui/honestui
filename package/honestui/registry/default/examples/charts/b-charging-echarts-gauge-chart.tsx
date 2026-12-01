"use client";

import { GaugeChart, type ChartConfig } from "@/registry/default/charts/gauge-chart";

// Scenario: An electric car charging, as a ring with a dotted dial
const CHARGE = 68;

const chartConfig = {
  charge: { label: "Charged", colors: { light: ["#a3e635", "#059669"], dark: ["#bef264", "#10b981"] } },
} satisfies ChartConfig;

export function ChargingGaugeChart() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-between gap-4 p-4">
      <div className="relative aspect-square w-full max-w-56">
        <GaugeChart value={CHARGE} dataKey="charge" config={chartConfig} className="h-full w-full">
          <GaugeChart.Arc type="full" thickness={10} />
          <GaugeChart.Center className="sr-only" valueFormatter={(value) => `${value}%`} />
        </GaugeChart>
        <svg viewBox="0 0 100 100" className="text-muted-foreground/50 pointer-events-none absolute inset-0" aria-hidden>
          <circle cx="50" cy="50" r="37" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeDasharray="0.1 5" />
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1">
          <span className="text-primary text-5xl leading-none font-semibold tracking-tighter">
            {CHARGE}
            <span className="text-muted-foreground text-xl font-light">%</span>
          </span>
          <span className="text-muted-foreground text-xs">381 km</span>
        </div>
      </div>
      <p className="text-center text-xs">
        <span className="text-primary font-medium">Full at 06:40</span>
        <span className="text-muted-foreground"> charging at 11 kW</span>
      </p>
    </div>
  );
}
