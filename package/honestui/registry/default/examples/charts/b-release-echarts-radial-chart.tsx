"use client";

import { RadialChart, type ChartConfig } from "@/registry/default/charts/radial-chart";

// Scenario: Tasks left before a release, as a segmented half ring
const release = [{ name: "tasks", done: 46, review: 9, active: 12, blocked: 5 }];

const states = [
  { key: "done", label: "Done", bar: "bg-[#059669] dark:bg-[#34d399]" },
  { key: "review", label: "Review", bar: "bg-[#84cc16] dark:bg-[#a3e635]" },
  { key: "active", label: "Active", bar: "bg-[#f59e0b] dark:bg-[#fbbf24]" },
  { key: "blocked", label: "Blocked", bar: "bg-[#e11d48] dark:bg-[#fb7185]" },
] as const;

const chartConfig = {
  done: { label: "Done", colors: { light: ["#059669"], dark: ["#34d399"] } },
  review: { label: "Review", colors: { light: ["#84cc16"], dark: ["#a3e635"] } },
  active: { label: "Active", colors: { light: ["#f59e0b"], dark: ["#fbbf24"] } },
  blocked: { label: "Blocked", colors: { light: ["#e11d48"], dark: ["#fb7185"] } },
} satisfies ChartConfig;

const TOTAL = states.reduce((sum, { key }) => sum + release[0][key], 0);

export function ReleaseRadialChart() {
  return (
    <div className="flex h-full w-full flex-col p-4">
      <RadialChart
        data={release}
        nameKey="name"
        config={chartConfig}
        max={TOTAL}
        startAngle={180}
        endAngle={0}
        innerRadius="82%"
        className="min-h-44 w-full flex-1"
      >
        {states.map(({ key }) => (
          <RadialChart.Bar key={key} dataKey={key} stackId="tasks" cornerRadius={8} />
        ))}
        <RadialChart.Center
          value={`${Math.round((release[0].done / TOTAL) * 100)}%`}
          label="Ready to ship"
          className="[&>*:first-child]:text-4xl"
        />
        <RadialChart.Tooltip />
      </RadialChart>
      <div className="mt-6 flex gap-1">
        {states.map(({ key, label, bar }) => (
          <div key={key} className="flex min-w-11 flex-col gap-1" style={{ flexGrow: release[0][key], flexBasis: 0 }}>
            <span className="text-primary text-sm font-medium tabular-nums">{release[0][key]}</span>
            <span aria-hidden className={`h-1.5 rounded-full ${bar}`} />
            <span className="text-muted-foreground text-[10px]">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
