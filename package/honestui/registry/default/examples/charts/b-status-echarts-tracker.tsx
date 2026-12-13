"use client";

import { Tracker, type ChartConfig } from "@/registry/default/charts/tracker";

// Scenario: A public status page, one tall row of pills per service
const DAYS = 45;
function history(issues: Record<number, "degraded" | "outage">) {
  return Array.from({ length: DAYS }, (_, index) => ({
    day: index === DAYS - 1 ? "Today" : `${DAYS - 1 - index} days ago`,
    status: issues[index] ?? "operational",
  }));
}

const services = [
  { name: "Website", uptime: "99.99", data: history({ 14: "degraded" }) },
  { name: "API", uptime: "99.91", data: history({ 14: "outage", 31: "degraded" }) },
  { name: "Email", uptime: "99.97", data: history({ 38: "degraded" }) },
];

const chartConfig = {
  operational: { label: "Operational", colors: { light: ["#10b981"], dark: ["#10b981"] } },
  degraded: { label: "Degraded", colors: { light: ["#f59e0b"], dark: ["#f59e0b"] } },
  outage: { label: "Outage", colors: { light: ["#ef4444"], dark: ["#ef4444"] } },
} satisfies ChartConfig;

export function StatusTracker() {
  return (
    <div className="flex h-full w-full flex-col justify-between gap-6 p-4">
      {services.map(({ name, uptime, data }) => (
        <div key={name} className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <span className="text-primary text-sm font-semibold tracking-tight">{name}</span>
            <span className="text-primary text-xl font-semibold tracking-tight tabular-nums">
              {uptime}
              <span className="text-muted-foreground ml-0.5 text-sm font-light">%</span>
            </span>
          </div>
          <Tracker
            data={data}
            config={chartConfig}
            statusKey="status"
            labelKey="day"
            height={38}
            gap={3}
            radius={99}
            ariaLabel={`${name} status, last ${DAYS} days`}
          />
        </div>
      ))}
    </div>
  );
}
