"use client";

import { Heatmap, type ChartConfig } from "@/registry/default/charts/heatmap";

// Scenario: Share of each monthly signup group still active, month by month
const cohorts = [
  { cohort: "January", rates: [100, 72, 61, 54, 50, 47] },
  { cohort: "February", rates: [100, 74, 65, 58, 53] },
  { cohort: "March", rates: [100, 70, 60, 55] },
  { cohort: "April", rates: [100, 78, 69] },
  { cohort: "May", rates: [100, 81] },
  { cohort: "June", rates: [100] },
];

const data = cohorts.flatMap(({ cohort, rates }) =>
  rates.map((active, month) => ({ cohort, month: `Month ${month}`, active })),
);

const chartConfig = {
  active: {
    label: "Still active",
    colors: { light: ["#f5f3ff", "#c4b5fd"], dark: ["#1e1b4b", "#6d28d9"] },
  },
} satisfies ChartConfig;

const percent = (value: number) => `${value}%`;

export function ExampleValuesHeatmap() {
  return (
    <Heatmap
      data={data}
      config={chartConfig}
      xDataKey="month"
      yDataKey="cohort"
      valueDataKey="active"
      min={40}
      max={100}
      className="h-full w-full p-4"
      ariaLabel="Retention by signup month. Later groups keep more people: 81% of May signups were active after one month, against 72% of January signups."
    >
      <Heatmap.XAxis />
      <Heatmap.YAxis />
      <Heatmap.Tooltip valueFormatter={percent} />
      <Heatmap.Cells showValues valueFormatter={percent} /> {/* [!code highlight] */}
    </Heatmap>
  );
}
