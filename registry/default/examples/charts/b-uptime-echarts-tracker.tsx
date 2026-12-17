"use client";

import { Tracker, type ChartConfig } from "@/registry/default/charts/tracker";

// Scenario: Uptime monitor
const interruptions: Record<number, number> = { 6: 12, 17: 39, 24: 9 };
const data = Array.from({ length: 30 }, (_, i) => {
  const minutes = interruptions[i + 1] ?? 0;
  return {
    date: "Sep " + (i + 1),
    minutes,
    status: minutes === 0 ? "online" : minutes < 15 ? "degraded" : "outage",
  };
});
const downtime = data.reduce((sum, day) => sum + day.minutes, 0);
const uptime = 100 * (1 - downtime / (data.length * 1440));
const chartConfig = {
  online: { label: "Online", colors: { light: ["#059669"], dark: ["#10b981"] } },
  degraded: { label: "Degraded", colors: { light: ["#d97706"], dark: ["#f59e0b"] } },
  outage: { label: "Outage", colors: { light: ["#dc2626"], dark: ["#f87171"] } },
} satisfies ChartConfig;
export function UptimeTracker() {
  return (
    <div className="flex h-full w-full flex-col justify-center gap-6 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Payments API</span>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
              {uptime.toFixed(2)}%
            </span>
            <span className="text-muted-foreground text-xs">uptime</span>
          </div>
        </div>
        <span className="text-muted-foreground text-xs">September · 30 days</span>
      </div>
      <Tracker
        data={data}
        config={chartConfig}
        statusKey="status"
        labelKey="date"
        valueKey="minutes"
        valueFormatter={(value) => `${value} min down`}
        height={42}
        radius={3}
        gap={3}
        showLegend
        ariaLabel="Payments API status each day in September"
      />
      <div className="border-border border-t pt-4">
        <div className="flex flex-wrap items-start gap-x-6 gap-y-2 sm:gap-x-10">
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Days affected</span>
            <span className="text-primary text-lg font-semibold tracking-tight tabular-nums sm:text-xl">
              {data.filter((day) => day.minutes > 0).length}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Total downtime</span>
            <span className="text-primary text-lg font-semibold tracking-tight tabular-nums sm:text-xl">
              {downtime} min
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground text-xs">Worst day</span>
            <span className="text-primary text-lg font-semibold tracking-tight tabular-nums sm:text-xl">
              {Math.max(...data.map((day) => day.minutes))} min
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
