"use client";

import { Histogram, type ChartConfig } from "@/registry/default/charts/histogram";

// Scenario: Listening time
const data = [
  1, 1, 1, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4, 5, 5, 5, 6, 7, 8, 8, 9, 10, 11, 14, 16, 17, 20, 21, 22, 23, 23, 24, 25,
  25, 25, 26, 26, 26, 27, 27, 27, 28, 28, 28, 28, 29, 29, 29, 30, 30,
];

const chartConfig = {
  count: { label: "Sessions", colors: { light: ["#db2777"], dark: ["#ec4899"] } },
} satisfies ChartConfig;

const long = data.filter((time) => time >= 20).length;
const full = data.filter((time) => time === 30).length;
export function ListensHistogram() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-start gap-x-6 gap-y-2 sm:gap-x-10">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Sessions</span>
          <span className="text-primary text-lg font-semibold tracking-tight tabular-nums sm:text-xl">
            {data.length}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">At least 20 min</span>
          <span className="text-primary text-lg font-semibold tracking-tight tabular-nums sm:text-xl">{long}</span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Played in full</span>
          <span className="text-primary text-lg font-semibold tracking-tight tabular-nums sm:text-xl">{full}</span>
        </div>
      </div>
      <Histogram data={data} config={chartConfig} binWidth={3} mode="percent" className="min-h-48 w-full flex-1">
        <Histogram.Grid />
        <Histogram.XAxis tickFormatter={(value) => `${value}m`} />
        <Histogram.YAxis />
        <Histogram.Tooltip />
        <Histogram.Bars radius={3} />
      </Histogram>
    </div>
  );
}
