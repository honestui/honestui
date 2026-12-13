"use client";

import { Sparkline, type ChartConfig } from "@/registry/default/charts/sparkline";

// Scenario: Four store metrics in columns, each resting on its own trend
const METRICS = [
  { label: "Sales", prefix: "$", unit: "k", color: "#D41F12", values: [41.2, 42.8, 40.9, 43.6, 44.1, 46.3, 45.2, 47.9, 48.4, 47.1, 50.2, 52.6] },
  { label: "Orders", prefix: "", unit: "", color: "#F37A00", values: [612, 634, 598, 641, 655, 672, 660, 694, 701, 689, 724, 748] },
  { label: "Basket", prefix: "$", unit: "", color: "#62C9D4", values: [67.3, 67.5, 68.4, 68, 67.3, 68.9, 68.5, 69, 69, 68.4, 69.3, 70.3] },
  { label: "Returns", prefix: "", unit: "%", color: "#007292", values: [4.8, 4.9, 4.6, 4.7, 4.3, 4.4, 4.1, 4.2, 3.9, 3.8, 3.6, 3.4] },
];

export function MetricsSparkline() {
  return (
    <div className="grid h-full w-full grid-cols-2 gap-y-6 p-4 sm:grid-cols-4">
      {METRICS.map(({ label, prefix, unit, color, values }) => {
        const config: ChartConfig = { value: { label, colors: { light: [color], dark: [color] } } };
        const last = values[values.length - 1];
        const change = (last / values[0] - 1) * 100;
        return (
          <div
            key={label}
            className="border-border flex min-w-0 flex-col justify-between gap-4 px-4 even:border-l sm:border-l sm:first:border-l-0"
          >
            <div className="flex flex-col gap-1.5">
              <span className="text-primary flex items-center gap-2 text-xs font-medium">
                <span aria-hidden className="size-2 rounded-[2px]" style={{ backgroundColor: color }} />
                {label}
              </span>
              <span className="text-primary text-2xl leading-none font-semibold tracking-tight tabular-nums sm:text-3xl">
                {prefix}
                {last}
                <span className="text-muted-foreground ml-1 text-sm font-light">{unit}</span>
              </span>
              <span className="text-muted-foreground text-xs tabular-nums">
                {change < 0 ? "−" : "+"}
                {Math.abs(change).toFixed(1)}%
              </span>
            </div>
            <Sparkline
              data={values.map((value, index) => ({ week: `Week ${index + 1}`, value }))}
              config={config}
              dataKey="value"
              xDataKey="week"
              variant="area"
              className="h-20 w-full sm:h-36"
            >
              <Sparkline.Tooltip variant="frosted-glass" />
            </Sparkline>
          </div>
        );
      })}
    </div>
  );
}
