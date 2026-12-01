"use client";

import { CandlestickChart, type ChartConfig } from "@/registry/default/charts/candlestick-chart";

// Scenario: An open share position with its entry, target, and stop drawn on the chart
const round = (value: number) => Math.round(value * 100) / 100;
const data = (() => {
  const rows: { date: string; open: number; high: number; low: number; close: number }[] = [];
  let close = 83.6;
  const day = new Date(Date.UTC(2026, 9, 12));
  while (rows.length < 32) {
    if (day.getUTCDay() !== 0 && day.getUTCDay() !== 6) {
      const i = rows.length;
      const open = round(close + Math.sin(i * 1.9) * 0.3);
      close = round(open + Math.sin(i * 0.42) * 0.7 + Math.cos(i * 1.6) * 0.9 + 0.2);
      rows.push({
        date: day.toISOString().slice(0, 10),
        open,
        close,
        high: round(Math.max(open, close) + 0.3 + Math.abs(Math.sin(i * 2.6)) * 0.7),
        low: round(Math.min(open, close) - 0.3 - Math.abs(Math.cos(i * 3.3)) * 0.7),
      });
    }
    day.setUTCDate(day.getUTCDate() + 1);
  }
  return rows;
})();

const SHARES = 120;
const ENTRY = 86;
const TARGET = 98;
const STOP = 81;
const last = data[data.length - 1].close;
const gain = (last - ENTRY) * SHARES;

const chartConfig = {
  up: { label: "Up", colors: { light: ["#18181b"], dark: ["#fafafa"] } },
  down: { label: "Down", colors: { light: ["#18181b"], dark: ["#fafafa"] } },
} satisfies ChartConfig;

const usd = (value: number) => `$${value.toFixed(2)}`;
const signed = (value: number) => `${value < 0 ? "−" : "+"}$${Math.abs(Math.round(value)).toLocaleString("en-US")}`;
const shortDate = (value: string) =>
  new Date(`${value}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export function PositionCandlestickChart() {
  return (
    <div className="flex h-full w-full flex-col p-4">
      <div className="flex justify-between">
        <div className="flex">
          <div className="flex flex-col gap-2">
            <span className="text-muted-foreground font-mono text-xs">{"[↗] Gain"}</span>
            <span className="text-primary font-mono text-3xl tracking-tighter">{signed(gain)}</span>
          </div>
          <hr className="mx-4 h-full border-l border-dashed" />
          <div className="flex flex-col gap-2">
            <span className="text-muted-foreground font-mono text-xs">{"[÷] Reward"}</span>
            <span className="text-primary font-mono text-3xl tracking-tighter">
              {((TARGET - ENTRY) / (ENTRY - STOP)).toFixed(1)}:1
            </span>
          </div>
        </div>
        <div className="text-muted-foreground hidden flex-col justify-end gap-1 font-mono text-[10px] sm:flex">
          <span>
            {"// SHARES: "}
            <span className="text-primary">{SHARES}</span>
          </span>
          <span>
            {"// FILL: "}
            <span className="text-primary">HOLLOW = UP</span>
          </span>
        </div>
      </div>

      <hr className="my-4 border-t border-dashed" />

      <CandlestickChart
        data={data}
        config={chartConfig}
        xDataKey="date"
        className="min-h-44 w-full flex-1"
        chartOptions={{ yAxis: { type: "value", show: false, min: STOP - 1, max: TARGET + 2 } }}
      >
        <CandlestickChart.XAxis tickFormatter={shortDate} hideDots />
        <CandlestickChart.Tooltip valueFormatter={usd} labelFormatter={shortDate} crosshair={false} />
        <CandlestickChart.ReferenceLine y={TARGET} label={`Target ${TARGET}`} labelPosition="end" />
        <CandlestickChart.ReferenceLine y={ENTRY} label={`Entry ${ENTRY}`} labelPosition="end" />
        <CandlestickChart.ReferenceLine y={STOP} label={`Stop ${STOP}`} labelPosition="end" />
        <CandlestickChart.Candles variant="hollow" width={0.55} />
      </CandlestickChart>
    </div>
  );
}
