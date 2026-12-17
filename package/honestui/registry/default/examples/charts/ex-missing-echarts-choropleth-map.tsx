"use client";

import { ChoroplethMap, type ChartConfig } from "@/registry/default/charts/choropleth-map";

// Scenario: Recycling rates in reporting states
const data = [
  { name: "CA", value: 54 },
  { name: "WA", value: 63 },
  { name: "OR", value: 59 },
  { name: "NV", value: 33 },
  { name: "AZ", value: 31 },
  { name: "UT", value: 42 },
  { name: "ID", value: 34 },
  { name: "MT", value: 29 },
  { name: "WY", value: 22 },
  { name: "CO", value: 51 },
  { name: "NM", value: 19 },
  { name: "TX", value: 37 },
  { name: "OK", value: 25 },
  { name: "KS", value: 41 },
  { name: "NE", value: 34 },
  { name: "ND", value: 28 },
  { name: "SD", value: 31 },
];

const chartConfig = {
  value: {
    label: "Recycled",
    colors: {
      light: ["#d1fae5", "#6ee7b7", "#10b981", "#047857", "#064e3b"],
      dark: ["#022c22", "#065f46", "#059669", "#34d399", "#a7f3d0"],
    },
  },
} satisfies ChartConfig;

export function MissingChoroplethMap() {
  return (
    <ChoroplethMap
      data={data}
      config={chartConfig}
      min={0}
      max={70}
      noDataLabel="Unreported"
      className="h-full w-full p-4"
    >
      <ChoroplethMap.Legend />
      <ChoroplethMap.Tooltip valueFormatter={(value) => `${value}%`} />
      <ChoroplethMap.Regions borderWidth={1} />
    </ChoroplethMap>
  );
}
