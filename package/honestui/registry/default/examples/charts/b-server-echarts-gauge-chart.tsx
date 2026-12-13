"use client";

import { GaugeChart, type ChartConfig } from "@/registry/default/charts/gauge-chart";

// Scenario: Four readings from one server, with only the critical one in color
const readings = [
  { name: "CPU", value: 42, detail: "16 CORES" },
  { name: "MEM", value: 78, detail: "50/64 GB" },
  { name: "DISK", value: 93, detail: "446/480 GB" },
  { name: "NET", value: 24, detail: "240 MB/S" },
];

const normal = {
  load: { label: "Load", colors: { light: ["#18181b"], dark: ["#fafafa"] } },
} satisfies ChartConfig;
const critical = {
  load: { label: "Load", colors: { light: ["#E43861"], dark: ["#E43861"] } },
} satisfies ChartConfig;

export function ServerGaugeChart() {
  return (
    <div className="flex h-full w-full flex-col p-4 font-mono">
      <div className="flex items-end justify-between gap-4">
        <span className="text-primary text-xl tracking-tighter sm:text-2xl">db-primary-02</span>
        <span className="text-muted-foreground text-[10px]">
          {"// UP: "}
          <span className="text-primary">41D 07H</span>
        </span>
      </div>
      <hr className="my-4 border-t border-dashed" />
      <div className="my-auto grid grid-cols-2 gap-y-6 sm:grid-cols-4">
        {readings.map(({ name, value, detail }, index) => (
          <div
            key={name}
            className={`flex min-w-0 flex-col items-center gap-2 border-dashed ${index % 2 ? "border-l" : ""} ${index === 2 ? "sm:border-l" : ""}`}
          >
            <div className="relative h-28 w-full">
              <GaugeChart
                value={value}
                dataKey="load"
                config={value >= 90 ? critical : normal}
                className="h-full w-full"
                ariaLabel={`${name} ${value}%`}
              >
                <GaugeChart.Arc type="arc" thickness={3} roundCap={false} />
              </GaugeChart>
              <span
                className={`pointer-events-none absolute inset-0 flex items-center justify-center text-2xl tracking-tighter ${value >= 90 ? "text-rose-700 dark:text-rose-400" : "text-primary"}`}
              >
                {value}
              </span>
            </div>
            <span className="text-primary text-xs">{`[${name}]`}</span>
            <span className="text-muted-foreground text-[10px]">{detail}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
