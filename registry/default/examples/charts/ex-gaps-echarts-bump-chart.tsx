"use client";

import { BumpChart, type ChartConfig } from "@/registry/default/charts/bump-chart";

// Scenario: Weekly podcast positions
const data = [
  { period: "W1", art: 1, news: 2, food: 3 },
  { period: "W2", art: 2, news: 4, food: 1 },
  { period: "W3", art: 3, news: null, food: 2 },
  { period: "W4", art: 1, news: null, food: 4 },
  { period: "W5", art: 2, news: 5, food: 3 },
  { period: "W6", art: 3, news: 4, food: 1 },
];

const chartConfig = {
  art: { label: "Art", colors: { light: ["#db2777"], dark: ["#ec4899"] } },
  news: { label: "News", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
  food: { label: "Food", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
} satisfies ChartConfig;

export function GapsBumpChart() {
  return (
    <BumpChart data={data} config={chartConfig} xDataKey="period" maxRank={5} className="h-full w-full p-4">
      <BumpChart.Grid />
      <BumpChart.XAxis />
      <BumpChart.YAxis />
      <BumpChart.Legend />
      <BumpChart.Tooltip />
      <BumpChart.Line dataKey="art" hollow />
      <BumpChart.Line dataKey="news" hollow />
      <BumpChart.Line dataKey="food" hollow />
    </BumpChart>
  );
}
