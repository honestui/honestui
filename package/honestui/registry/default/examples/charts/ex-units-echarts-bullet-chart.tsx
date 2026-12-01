"use client";

import { BulletChart, type ChartConfig } from "@/registry/default/charts/bullet-chart";

// Scenario: Fundraising goals with a fixed scale and no quality ranges
const data = [
  { goal: "Donations", unit: "USD", raised: 42500, target: 60000, max: 80000 },
  { goal: "Volunteers", unit: "People", raised: 138, target: 120, max: 160 },
  { goal: "Repeat donors", unit: "Share", raised: 46, target: 50, max: 100 },
];

const chartConfig = {
  raised: { label: "So far", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
  target: { label: "Goal", colors: { light: ["#0a0a0a"], dark: ["#fafafa"] } },
} satisfies ChartConfig;

const format = (value: number, row: number) =>
  row === 0 ? `$${(value / 1000).toLocaleString("en-US")}k` : row === 2 ? `${value}%` : String(value);

export function ExampleUnitsBulletChart() {
  return (
    <BulletChart
      data={data}
      config={chartConfig}
      labelDataKey="goal"
      descriptionDataKey="unit"
      valueDataKey="raised"
      targetDataKey="target"
      maxDataKey="max" // [!code highlight]
      className="h-full w-full p-4"
    >
      <BulletChart.Tooltip valueFormatter={format} />
      <BulletChart.Axis tickFormatter={format} /> {/* [!code highlight] */}
      <BulletChart.Ranges />
      <BulletChart.Measure />
      <BulletChart.Target />
    </BulletChart>
  );
}
