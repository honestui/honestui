"use client";

import { Heatmap, type ChartConfig } from "@/registry/default/charts/heatmap";

// Scenario: Round-trip time between data centers, as pills
const REGIONS = ["Oregon", "Virginia", "Dublin", "Mumbai", "Tokyo"];
const times = [
  [2, 62, 128, 218, 97],
  [63, 1, 71, 187, 156],
  [129, 72, 2, 121, 212],
  [221, 189, 123, 2, 124],
  [98, 158, 214, 125, 1],
];

const data = times.flatMap((row, from) => row.map((ms, to) => ({ from: REGIONS[from], to: REGIONS[to], ms })));
const sorted = data.filter((row) => row.from !== row.to).map((row) => row.ms).sort((a, b) => a - b);

const STATS = [
  { label: "Fastest", value: sorted[0] },
  { label: "Slowest", value: sorted[sorted.length - 1] },
];

const chartConfig = {
  ms: {
    label: "Round trip",
    colors: { light: ["#ecfdf5", "#99f6e4", "#2dd4bf", "#0f766e"], dark: ["#042f2e", "#0f766e", "#2dd4bf", "#ccfbf1"] },
  },
} satisfies ChartConfig;

export function RegionsHeatmap() {
  return (
    <div className="flex h-full w-full flex-col p-4">
      <div className="flex items-start justify-between gap-5">
        <div>
          <p className="text-primary text-base font-semibold tracking-tight sm:text-lg">Between regions</p>
          <p className="text-muted-foreground mt-0.5 text-xs">Median round trip, row to column</p>
        </div>
        <div className="grid shrink-0 grid-cols-2 gap-4 text-right sm:gap-6">
          {STATS.map(({ label, value }) => (
            <div key={label}>
              <p className="text-muted-foreground text-[10px] tracking-wide uppercase">{label}</p>
              <p className="text-primary text-lg font-semibold tabular-nums">{value} ms</p>
            </div>
          ))}
        </div>
      </div>
      <Heatmap
        data={data}
        config={chartConfig}
        xDataKey="to"
        yDataKey="from"
        valueDataKey="ms"
        min={0}
        max={230}
        className="mt-4 min-h-52 w-full flex-1"
      >
        <Heatmap.XAxis tickFormatter={(name) => name.slice(0, 3)} />
        <Heatmap.YAxis />
        <Heatmap.Tooltip valueFormatter={(value) => `${value} ms`} />
        <Heatmap.Cells radius={99} gap={6} showValues />
      </Heatmap>
    </div>
  );
}
