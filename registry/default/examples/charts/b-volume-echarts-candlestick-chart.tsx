"use client";

import { CandlestickChart, type ChartConfig } from "@/registry/default/charts/candlestick-chart";

// Scenario: Trading volume
const closes = [
  42, 43.2, 42.6, 43.4, 44.2, 45, 44, 43.6, 44.3, 45.6, 46.2, 45.1, 44.6, 45.3, 46.4, 47, 46.7, 48, 48.5, 47.3,
  47.7, 48.2, 49.6, 50.1,
];
const volumes = [32, 39, 24, 30, 33, 41, 48, 32, 26, 63, 44, 54, 28, 39, 41, 57, 28, 65, 76, 51, 38, 46, 64, 83];
const data = closes.map((close, i) => {
  const open = closes[i - 1] ?? 41.5;
  const day = new Date(Date.UTC(2026, 5, 1 + i + 2 * Math.floor(i / 5)));
  return {
    date: day.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
    open,
    close,
    high: Math.max(open, close) + 0.4 + (i % 4) * 0.14,
    low: Math.min(open, close) - 0.25 - (i % 3) * 0.2,
    volume: volumes[i] * 1000,
  };
});
const latest = data[data.length - 1];
const baseline = data.slice(0, -1).reduce((sum, row) => sum + row.volume, 0) / (data.length - 1);

const chartConfig = {
  up: { label: "Up", colors: { light: ["#059669"], dark: ["#10b981"] } },
  down: { label: "Down", colors: { light: ["#e11d48"], dark: ["#fb7185"] } },
} satisfies ChartConfig;

export function VolumeCandlestickChart() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Latest volume</span>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
              {latest.volume.toLocaleString()}
            </span>
            <span className="text-muted-foreground text-xs">shares</span>
          </div>
        </div>
        <div className="text-end">
          <div className="text-muted-foreground text-xs">Vs. prior average</div>
          <span className="text-primary text-lg font-semibold tracking-tight tabular-nums sm:text-xl">
            {(latest.volume / baseline).toFixed(2)}×
          </span>
        </div>
      </div>
      <CandlestickChart
        data={data}
        config={chartConfig}
        xDataKey="date"
        volumeDataKey="volume"
        className="min-h-52 w-full flex-1"
      >
        <CandlestickChart.Grid />
        <CandlestickChart.XAxis />
        <CandlestickChart.YAxis tickFormatter={(value) => `$${value.toFixed(0)}`} />
        <CandlestickChart.Tooltip valueFormatter={(value) => `$${value.toFixed(2)}`} />
        <CandlestickChart.Volume height={0.32} />
        <CandlestickChart.Candles width={0.55} />
      </CandlestickChart>
    </div>
  );
}
