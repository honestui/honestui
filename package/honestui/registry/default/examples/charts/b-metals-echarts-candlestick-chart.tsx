"use client";

import { CandlestickChart, type ChartConfig } from "@/registry/default/charts/candlestick-chart";

// Scenario: Copper price over six months, drawn edge to edge
const round = (value: number) => Math.round(value * 100) / 100;
const data = (() => {
  const rows: { date: string; open: number; high: number; low: number; close: number; volume: number }[] = [];
  let close = 418;
  const day = new Date(Date.UTC(2026, 5, 1));
  while (rows.length < 64) {
    if (day.getUTCDay() !== 0 && day.getUTCDay() !== 6) {
      const i = rows.length;
      const open = round(close + Math.sin(i * 2.1) * 1.2);
      close = round(open + Math.sin(i * 0.13) * 1.9 + Math.cos(i * 1.4) * 3.1 + 0.34);
      rows.push({
        date: day.toISOString().slice(0, 10),
        open,
        close,
        high: round(Math.max(open, close) + 1 + Math.abs(Math.sin(i * 3.7)) * 2.6),
        low: round(Math.min(open, close) - 1 - Math.abs(Math.cos(i * 2.9)) * 2.6),
        volume: Math.round(18400 + Math.abs(Math.sin(i * 0.9)) * 9200 + Math.abs(close - open) * 2100),
      });
    }
    day.setUTCDate(day.getUTCDate() + 1);
  }
  return rows;
})();

const chartConfig = {
  up: { label: "Up", colors: { light: ["#ea580c"], dark: ["#fb923c"] } },
  down: { label: "Down", colors: { light: ["#d6d3d1"], dark: ["#57534e"] } },
} satisfies ChartConfig;

const usd = (value: number) => `$${value.toFixed(2)}`;
const shortDate = (value: string) =>
  new Date(`${value}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

const LAST = data[data.length - 1].close;
const CHANGE = (LAST / data[0].open - 1) * 100;

export function MetalsCandlestickChart() {
  return (
    <div className="flex h-full w-full flex-col">
      <div className="flex items-start justify-between gap-4 px-4 pt-4">
        <div className="flex flex-col gap-1">
          <span className="text-primary text-base font-semibold tracking-tight sm:text-lg">Copper</span>
          <span className="text-muted-foreground text-xs">US dollars per 100 pounds</span>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums sm:text-4xl">{usd(LAST)}</span>
          <span className="text-xs font-medium text-orange-700 tabular-nums dark:text-orange-400">
            {CHANGE < 0 ? "−" : "+"}
            {Math.abs(CHANGE).toFixed(1)}% in three months
          </span>
        </div>
      </div>
      <CandlestickChart
        data={data}
        config={chartConfig}
        xDataKey="date"
        volumeDataKey="volume"
        className="mt-2 min-h-44 w-full flex-1"
        chartOptions={{ grid: { left: 0, right: 0, top: 16, bottom: 0, outerBoundsMode: "none" } }}
      >
        <CandlestickChart.Tooltip variant="frosted-glass" valueFormatter={usd} labelFormatter={shortDate} crosshair={false} />
        <CandlestickChart.Volume height={0.18} />
        <CandlestickChart.Candles width={0.5} />
      </CandlestickChart>
    </div>
  );
}
