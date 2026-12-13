"use client";

import { CandlestickChart, type ChartConfig } from "@/registry/default/charts/candlestick-chart";

// Scenario: Two grain prices side by side, with their crosshairs joined
const round = (value: number) => Math.round(value * 100) / 100;
function prices(start: number, size: number, drift: number, phase: number) {
  let close = start;
  return Array.from({ length: 30 }, (_, i) => {
    const open = round(close + Math.sin(i * 2.4 + phase) * size * 0.3);
    close = round(open + Math.sin(i * 0.5 + phase) * size * 0.8 + Math.cos(i * 1.8 + phase) * size * 0.6 + drift);
    return {
      date: `Nov ${i + 1}`,
      open,
      close,
      high: round(Math.max(open, close) + size * (0.25 + Math.abs(Math.sin(i * 3.1 + phase)) * 0.6)),
      low: round(Math.min(open, close) - size * (0.25 + Math.abs(Math.cos(i * 2.7 + phase)) * 0.6)),
    };
  });
}

const palette = (rise: string, fall: string): ChartConfig => ({
  up: { label: "Up", colors: { light: [rise], dark: [rise] } },
  down: { label: "Down", colors: { light: [fall], dark: [fall] } },
});

const markets = [
  { name: "Wheat", color: "#f59e0b", data: prices(212, 2.2, 0.5, 0), config: palette("#f59e0b", "#fcd9a1") },
  { name: "Corn", color: "#2f6bff", data: prices(168, 1.6, -0.35, 1.3), config: palette("#2f6bff", "#a9c2ff") },
];

const usd = (value: number) => `$${value.toFixed(2)}`;

export function GrainsCandlestickChart() {
  return (
    <div className="grid h-full w-full gap-6 p-4 sm:grid-cols-2 sm:gap-10">
      {markets.map(({ name, color, data, config }) => {
        const first = data[0].open;
        const last = data[data.length - 1].close;
        const change = (last / first - 1) * 100;
        return (
          <section key={name} className="flex min-w-0 flex-col">
            <div className="flex flex-col gap-1">
              <h3 className="text-muted-foreground flex items-center gap-2 text-sm">
                <span aria-hidden className="size-3 rounded-full border-2" style={{ borderColor: color }} />
                {name}
              </h3>
              <span className="text-primary text-2xl font-semibold tracking-tight sm:text-3xl">
                {change < 0 ? "−" : "+"}
                {Math.abs(change).toFixed(2)}%
              </span>
              <span className={change < 0 ? "text-rose-700 dark:text-rose-400" : "text-emerald-700 dark:text-emerald-400"}>
                {change < 0 ? "−" : "+"}${Math.abs(last - first).toFixed(2)} per ton
              </span>
            </div>
            <CandlestickChart
              data={data}
              config={config}
              xDataKey="date"
              syncId="grains"
              className="mt-3 min-h-32 w-full flex-1"
              chartOptions={{ grid: { left: 0, right: 0, top: 8, bottom: 0, outerBoundsMode: "none" } }}
            >
              <CandlestickChart.Tooltip variant="frosted-glass" valueFormatter={usd} labelFormatter={(label) => label} crosshair={false} />
              <CandlestickChart.Candles width={0.5} />
            </CandlestickChart>
          </section>
        );
      })}
    </div>
  );
}
