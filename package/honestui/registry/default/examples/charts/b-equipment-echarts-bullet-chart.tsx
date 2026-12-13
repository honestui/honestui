"use client";

import { BulletChart, type ChartConfig } from "@/registry/default/charts/bullet-chart";

// Scenario: One packing line's effectiveness and the three rates behind it
const rates = [
  { rate: "Availability", actual: 81.7, target: 90 },
  { rate: "Performance", actual: 94.2, target: 95 },
  { rate: "Quality", actual: 99.1, target: 99 },
].map((row) => ({ ...row, ranges: [60, 85, 100] }));

const chartConfig = {
  actual: { label: "This week", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
  target: { label: "Target", colors: { light: ["#0a0a0a"], dark: ["#fafafa"] } },
} satisfies ChartConfig;

// Effectiveness is the three rates multiplied together.
const OEE = rates.reduce((product, { actual }) => (product * actual) / 100, 100);

export function EquipmentBulletChart() {
  return (
    <div className="grid h-full w-full items-center gap-4 p-4 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-8">
      <div className="flex flex-col gap-1 sm:gap-2">
        <span className="text-muted-foreground text-[10px] tracking-wide uppercase">Packing line B</span>
        <span className="text-primary text-5xl leading-none font-semibold tracking-tighter sm:text-7xl">
          {OEE.toFixed(0)}
          <span className="text-muted-foreground text-2xl">%</span>
        </span>
        <span className="text-muted-foreground text-xs">Overall effectiveness</span>
      </div>
      <BulletChart
        data={rates}
        config={chartConfig}
        labelDataKey="rate"
        valueDataKey="actual"
        targetDataKey="target"
        rangesDataKey="ranges"
        rangeLabels={["Low", "Typical", "High"]}
        labelWidth={100}
        className="h-56 w-full"
      >
        <BulletChart.Tooltip valueFormatter={(value) => `${value}%`} />
        <BulletChart.Axis tickFormatter={(value) => `${value}%`} />
        <BulletChart.Ranges />
        <BulletChart.Measure thickness={0.5} radius={99} />
        <BulletChart.Target length={1} width={3} />
      </BulletChart>
    </div>
  );
}
