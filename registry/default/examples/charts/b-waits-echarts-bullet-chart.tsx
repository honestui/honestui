"use client";

import { BulletChart, type ChartConfig } from "@/registry/default/charts/bullet-chart";

// Scenario: Waiting times as full-height pills against a limit, where shorter is better
const clinics = [
  { clinic: "Urgent care", wait: 38, limit: 45 },
  { clinic: "X-ray", wait: 21, limit: 30 },
  { clinic: "Blood tests", wait: 19, limit: 15 },
  { clinic: "Pharmacy", wait: 11, limit: 20 },
].map((row) => ({ ...row, ranges: [0, row.limit, 60] }));

const chartConfig = {
  wait: { label: "Wait", colors: { light: ["#38bdf8"], dark: ["#0284c7"] } },
  limit: { label: "Limit", colors: { light: ["#0a0a0a"], dark: ["#fafafa"] } },
} satisfies ChartConfig;

export function WaitsBulletChart() {
  return (
    <div className="flex h-full w-full flex-col p-4">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-primary text-base font-semibold tracking-tight sm:text-lg">Waiting times</span>
        <span className="text-muted-foreground text-xs">Minutes, median today</span>
      </div>
      <div className="mt-4 grid min-h-52 flex-1 grid-cols-[minmax(0,1fr)_2.5rem]">
        <BulletChart
          data={clinics}
          config={chartConfig}
          labelDataKey="clinic"
          valueDataKey="wait"
          targetDataKey="limit"
          rangesDataKey="ranges"
          rangeLabels={["", "Within limit", "Over limit"]}
          labelWidth={88}
          className="h-full w-full"
        >
          <BulletChart.Tooltip valueFormatter={(value) => `${value} min`} />
          <BulletChart.Ranges />
          <BulletChart.Measure thickness={1} radius={8} />
          <BulletChart.Target length={0.5} width={2} />
        </BulletChart>
        <ul className="grid grid-rows-4 py-2.5 text-right">
          {clinics.map(({ clinic, wait, limit }) => (
            <li
              key={clinic}
              className={
                wait > limit
                  ? "self-center text-xl font-semibold tracking-tight text-rose-700 dark:text-rose-400 tabular-nums"
                  : "text-primary self-center text-xl font-semibold tracking-tight tabular-nums"
              }
            >
              {wait}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
