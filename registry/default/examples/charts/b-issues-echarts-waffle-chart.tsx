"use client";

import { WaffleChart, type ChartConfig } from "@/registry/default/charts/waffle-chart";

// Scenario: Issue triage
const data = [
  { name: "urgent", value: 7 },
  { name: "high", value: 17 },
  { name: "normal", value: 49 },
  { name: "low", value: 27 },
];

const chartConfig = {
  urgent: { label: "Urgent", colors: { light: ["#e11d48"], dark: ["#fb7185"] } },
  high: { label: "High", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
  normal: { label: "Normal", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  low: { label: "Low", colors: { light: ["#d4d4d8"], dark: ["#52525b"] } },
} satisfies ChartConfig;

const total = data.reduce((sum, row) => sum + row.value, 0);
export function IssuesWaffleChart() {
  return (
    <div className="grid h-full w-full min-w-0 items-center gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_11rem] sm:gap-8">
      <WaffleChart data={data} config={chartConfig} className="h-40 w-full sm:h-full sm:min-h-56">
        <WaffleChart.Tooltip />
        <WaffleChart.Cells fillFrom="top" gap={3} radius={3} />
      </WaffleChart>
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Open issues</span>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
              {total}
            </span>
          </div>
        </div>
        <ul className="grid grid-cols-2 gap-x-5 gap-y-2 text-xs sm:grid-cols-1 sm:gap-y-2.5">
          {data.map((item) => (
            <li className="flex items-center justify-between gap-2 tabular-nums" key={item.name}>
              <span className="text-muted-foreground flex items-center gap-2">
                <span
                  aria-hidden
                  className="size-2.5 rounded-[3px] bg-[var(--swatch)] dark:bg-[var(--swatch-dark)]"
                  style={
                    {
                      "--swatch": chartConfig[item.name as keyof typeof chartConfig].colors.light[0],
                      "--swatch-dark": chartConfig[item.name as keyof typeof chartConfig].colors.dark[0],
                    } as React.CSSProperties
                  }
                />
                {chartConfig[item.name as keyof typeof chartConfig].label}
              </span>
              <span className="text-primary font-medium">{item.value.toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
