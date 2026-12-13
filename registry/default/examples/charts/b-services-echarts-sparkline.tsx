"use client";

import { Sparkline, type ChartConfig } from "@/registry/default/charts/sparkline";

// Scenario: Four services and their last thirty minutes of traffic, terminal style
function series(base: number, swing: number, seed: number, rise = 0) {
  return Array.from({ length: 30 }, (_, index) => ({
    time: `${29 - index} min ago`,
    value: Math.round(
      base + Math.sin(index * 0.8 + seed) * swing + Math.cos(index * 2.1 + seed) * swing * 0.5 + (index > 21 ? rise * (index - 21) : 0),
    ),
  }));
}

const services = [
  { name: "checkout", data: series(182, 44, 2, 31), limit: 300 },
  { name: "catalog", data: series(74, 22, 4), limit: 150 },
  { name: "resize", data: series(238, 62, 6), limit: 400 },
  { name: "notify", data: series(41, 14, 8), limit: 100 },
].map((row) => ({ ...row, now: row.data[29].value }));

const normal = { value: { label: "p95", colors: { light: ["#18181b"], dark: ["#fafafa"] } } } satisfies ChartConfig;
const slow = { value: { label: "p95", colors: { light: ["#E43861"], dark: ["#E43861"] } } } satisfies ChartConfig;

export function ServicesSparkline() {
  return (
    <div className="flex h-full w-full flex-col justify-center p-4 font-mono">
      {services.map(({ name, data, now, limit }) => (
        <div
          key={name}
          className="grid grid-cols-[6.25rem_minmax(0,1fr)_4rem] items-center gap-3 border-t border-dashed py-4 first:border-t-0 sm:grid-cols-[8rem_minmax(0,1fr)_6rem] sm:gap-8"
        >
          <span className="text-primary text-xs">
            <span className="text-muted-foreground">{now > limit ? "[!] " : "[✓] "}</span>
            {name}
          </span>
          <Sparkline
            data={data}
            config={now > limit ? slow : normal}
            dataKey="value"
            xDataKey="time"
            variant="bar"
            className="h-10 w-full"
            ariaLabel={`${name} response time, last 30 minutes`}
          >
            <Sparkline.Tooltip valueFormatter={(value) => `${value} ms`} />
          </Sparkline>
          <span className={`text-right text-xl tracking-tighter sm:text-2xl ${now > limit ? "text-rose-700 dark:text-rose-400" : "text-primary"}`}>
            {now}
            <span className="text-muted-foreground ml-1 text-[10px] tracking-normal">MS</span>
          </span>
        </div>
      ))}
    </div>
  );
}
