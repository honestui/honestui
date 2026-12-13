"use client";

import { Sparkline, type ChartConfig } from "@/registry/default/charts/sparkline";

// Scenario: Visitors through the day at five library branches, as overlapping ridges
const hours = Array.from({ length: 25 }, (_, index) => 8 + index * 0.5);
const hill = (hour: number, center: number, width: number) => Math.exp(-(((hour - center) / width) ** 2));
const branches = [
  { name: "Central", peak: "13:00", color: "#7c3aed", at: (hour: number) => hill(hour, 13, 3) + hill(hour, 18, 1.4) * 0.4 },
  { name: "Riverside", peak: "10:30", color: "#4f46e5", at: (hour: number) => hill(hour, 10.5, 1.5) + hill(hour, 15.5, 2) * 0.6 },
  { name: "Northgate", peak: "16:00", color: "#0284c7", at: (hour: number) => hill(hour, 16, 1.7) + hill(hour, 11, 2) * 0.35 },
  { name: "Hillcrest", peak: "12:00", color: "#0d9488", at: (hour: number) => hill(hour, 12, 1.6) + hill(hour, 17, 1.2) * 0.5 },
  { name: "Docklands", peak: "18:00", color: "#65a30d", at: (hour: number) => hill(hour, 18, 1.6) + hill(hour, 9, 1.2) * 0.45 },
].map((branch) => ({
  ...branch,
  data: hours.map((hour) => ({
    time: `${Math.floor(hour)}:${hour % 1 ? "30" : "00"}`,
    visitors: Math.round(branch.at(hour) * 240),
  })),
}));

export function BranchesSparkline() {
  return (
    <div className="flex w-full flex-col p-4">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <span className="text-primary text-base font-semibold tracking-tight sm:text-lg">A day at the library</span>
        <span className="text-muted-foreground text-xs">Busiest at</span>
      </div>
      {branches.map(({ name, peak, color, data }, index) => {
        const config: ChartConfig = { visitors: { label: "Visitors", colors: { light: [color], dark: [color] } } };
        return (
          <div
            key={name}
            className={`border-border grid grid-cols-[4.5rem_minmax(0,1fr)_3rem] items-end gap-3 border-b ${index ? "-mt-5" : ""}`}
          >
            <span className="text-primary pb-1.5 text-xs font-medium">{name}</span>
            <Sparkline
              data={data}
              config={config}
              dataKey="visitors"
              xDataKey="time"
              variant="area"
              curve="smooth"
              strokeWidth={1.5}
              min={0}
              max={260}
              className="h-18 w-full"
              ariaLabel={`${name} visitors through the day, busiest at ${peak}`}
            >
              <Sparkline.Tooltip variant="frosted-glass" />
            </Sparkline>
            <span className="text-muted-foreground pb-1.5 text-right text-xs tabular-nums">{peak}</span>
          </div>
        );
      })}
    </div>
  );
}
