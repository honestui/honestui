"use client";

import { SankeyChart, type ChartConfig } from "@/registry/default/charts/sankey-chart";

// Scenario: How a city's recycling is sorted
const data = [
  { from: "Homes", to: "Sorting", tonnes: 420 },
  { from: "Offices", to: "Sorting", tonnes: 260 },
  { from: "Shops", to: "Sorting", tonnes: 180 },
  { from: "Sorting", to: "Paper", tonnes: 390 },
  { from: "Sorting", to: "Glass", tonnes: 240 },
  { from: "Sorting", to: "Metal", tonnes: 130 },
  { from: "Sorting", to: "Landfill", tonnes: 100 },
];

const chartConfig = {
  Homes: { label: "Homes", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
  Offices: { label: "Offices", colors: { light: ["#2563eb"], dark: ["#60a5fa"] } },
  Shops: { label: "Shops", colors: { light: ["#7c3aed"], dark: ["#a78bfa"] } },
  Sorting: { label: "Sorting plant", colors: { light: ["#475569"], dark: ["#94a3b8"] } },
} satisfies ChartConfig;

export function ExampleVerticalSankeyChart() {
  return (
    <SankeyChart
      data={data}
      config={chartConfig}
      sourceKey="from"
      targetKey="to"
      valueKey="tonnes"
      orient="vertical" // [!code highlight]
      className="h-full w-full p-4"
    >
      <SankeyChart.Labels />
      <SankeyChart.Tooltip valueFormatter={(value) => `${value} t`} />
      <SankeyChart.Links />
      <SankeyChart.Nodes gap={24} />
    </SankeyChart>
  );
}
