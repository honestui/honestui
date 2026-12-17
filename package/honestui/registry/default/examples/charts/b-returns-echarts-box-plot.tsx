"use client";

import { BoxPlot, type ChartConfig } from "@/registry/default/charts/box-plot";

// Scenario: Weekly changes
const data = [
  { name: "A", values: [-4, -2, -1, 0, 1, 1, 2, 2, 3, 5, 6, 9] },
  { name: "B", values: [-7, -4, -2, -2, -1, 0, 0, 1, 1, 2, 4, 5] },
  { name: "C", values: [-3, -1, 0, 1, 2, 3, 3, 4, 5, 6, 7, 10] },
];

const chartConfig = {
  A: { label: "A", colors: { light: ["#059669"], dark: ["#10b981"] } },
  B: { label: "B", colors: { light: ["#e11d48"], dark: ["#fb7185"] } },
  C: { label: "C", colors: { light: ["#059669"], dark: ["#10b981"] } },
} satisfies ChartConfig;

const values = data.flatMap((row) => row.values);
const gains = values.filter((v) => v > 0).length;
export function ReturnsBoxPlot() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Positive weeks</span>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
              {gains} of {values.length}
            </span>
          </div>
        </div>
        <span className="text-muted-foreground text-xs">Three funds · 12 weeks each</span>
      </div>
      <BoxPlot data={data} config={chartConfig} min={-10} max={10} className="min-h-48 w-full flex-1">
        <BoxPlot.Grid />
        <BoxPlot.XAxis />
        <BoxPlot.YAxis tickFormatter={(value) => `${value}%`} />
        <BoxPlot.Tooltip valueFormatter={(value) => `${value}%`} />
        <BoxPlot.Boxes variant="outline" width={0.35} />
      </BoxPlot>
    </div>
  );
}
