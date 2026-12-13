"use client";

import type { CSSProperties } from "react";

import { RadialChart, type ChartConfig } from "@/registry/default/charts/radial-chart";

// Scenario: Quarterly goals, with each result written in a list
const data = [
  { goal: "signups", percent: 92 },
  { goal: "revenue", percent: 78 },
  { goal: "retention", percent: 61 },
];

const chartConfig = {
  percent: { label: "Of goal" },
  signups: { label: "Signups", colors: { light: ["#2563eb"], dark: ["#60a5fa"] } },
  revenue: { label: "Revenue", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
  retention: { label: "Retention", colors: { light: ["#d97706"], dark: ["#fbbf24"] } },
} satisfies ChartConfig;

export function ExampleCardRadialChart() {
  return (
    <div className="bg-background @container grid w-full min-w-0 max-w-sm grid-cols-1 gap-4 rounded-lg border p-4 text-xs">
      <div className="grid gap-1">
        <span className="text-foreground text-sm font-medium">Quarterly goals</span>
        <span className="text-muted-foreground">Week 10 of 13</span>
      </div>
      <div className="grid grid-cols-1 items-center gap-4 @min-[18rem]:grid-cols-[9rem_minmax(0,1fr)]">
        <RadialChart
          className="h-36 w-full"
          data={data}
          dataKey="percent"
          nameKey="goal"
          config={chartConfig}
          max={100}
          innerRadius="36%"
          ariaLabel="Progress toward quarterly goals: signups 92%, revenue 78%, retention 61%"
        >
          <RadialChart.Bar barSize={10} />
        </RadialChart>
        <ul className="grid gap-3">
          {data.map((row) => {
            const entry = chartConfig[row.goal as "signups" | "revenue" | "retention"];
            return (
              <li key={row.goal} className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="size-2 rounded-[2px] bg-(--swatch) dark:bg-(--swatch-dark)"
                  style={
                    {
                      "--swatch": entry.colors.light[0],
                      "--swatch-dark": entry.colors.dark[0],
                    } as CSSProperties
                  }
                />
                <span className="text-muted-foreground">{entry.label}</span>
                <span className="text-foreground ml-auto font-mono tabular-nums">{row.percent}%</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
