"use client";

import { ScatterChart, type ChartConfig } from "@/registry/default/charts/scatter-chart";

// Scenario: Wildlife field survey
const data = [
  { species: "Fox", mass: 6, speed: 48, population: 1580 },
  { species: "Lynx", mass: 22, speed: 76, population: 140 },
  { species: "Wolf", mass: 45, speed: 60, population: 210 },
  { species: "Deer", mass: 72, speed: 70, population: 1147 },
  { species: "Boar", mass: 95, speed: 40, population: 889 },
  { species: "Bear", mass: 135, speed: 52, population: 96 },
  { species: "Red stag", mass: 160, speed: 66, population: 608 },
];

const chartConfig = {
  mass: { label: "Body mass" },
  speed: { label: "Top speed" },
  population: { label: "Population" },
  species: {
    label: "Species",
    colors: {
      light: ["#dbeafe", "#2563eb"],
      dark: ["#1e3a8a", "#60a5fa"],
    },
  },
} satisfies ChartConfig;

export function BubbleScatterChart() {
  return (
    <ScatterChart
      data={data}
      config={chartConfig}
      xDataKey="mass"
      yDataKey="speed"
      pointNameDataKey="species"
      className="h-full w-full p-4"
    >
      <ScatterChart.Grid />
      <ScatterChart.XAxis label="Body mass" hideDots min={0} max={180} tickFormatter={(value) => `${value} kg`} />
      <ScatterChart.YAxis hideDots min={0} max={100} tickFormatter={(value) => `${value} km/h`} />
      <ScatterChart.Tooltip
        xValueFormatter={(value) => `${value} kg`}
        yValueFormatter={(value) => `${value} km/h`}
        sizeValueFormatter={(value) => value.toLocaleString("en-US")}
      />
      <ScatterChart.Scatter
        dataKey="species"
        variant="bubble"
        sizeDataKey="population"
        minSize={12}
        maxSize={52}
        isClickable
      />
    </ScatterChart>
  );
}
