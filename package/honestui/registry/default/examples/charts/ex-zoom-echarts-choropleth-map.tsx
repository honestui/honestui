"use client";

import { ChoroplethMap, type ChartConfig } from "@/registry/default/charts/choropleth-map";

// Scenario: Broadband coverage
const data = [
  { name: "AL", value: 87 },
  { name: "AK", value: 82 },
  { name: "AZ", value: 93 },
  { name: "AR", value: 89 },
  { name: "CA", value: 99 },
  { name: "CO", value: 99 },
  { name: "CT", value: 93 },
  { name: "DE", value: 90 },
  { name: "DC", value: 96 },
  { name: "FL", value: 93 },
  { name: "GA", value: 96 },
  { name: "HI", value: 89 },
  { name: "ID", value: 87 },
  { name: "IL", value: 96 },
  { name: "IN", value: 94 },
  { name: "IA", value: 93 },
  { name: "KS", value: 90 },
  { name: "KY", value: 94 },
  { name: "LA", value: 83 },
  { name: "ME", value: 89 },
  { name: "MD", value: 95 },
  { name: "MA", value: 99 },
  { name: "MI", value: 95 },
  { name: "MN", value: 98 },
  { name: "MS", value: 82 },
  { name: "MO", value: 89 },
  { name: "MT", value: 82 },
  { name: "NE", value: 88 },
  { name: "NV", value: 94 },
  { name: "NH", value: 98 },
  { name: "NJ", value: 96 },
  { name: "NM", value: 85 },
  { name: "NY", value: 97 },
  { name: "NC", value: 94 },
  { name: "ND", value: 87 },
  { name: "OH", value: 98 },
  { name: "OK", value: 87 },
  { name: "OR", value: 94 },
  { name: "PA", value: 96 },
  { name: "RI", value: 95 },
  { name: "SC", value: 93 },
  { name: "SD", value: 87 },
  { name: "TN", value: 90 },
  { name: "TX", value: 93 },
  { name: "UT", value: 96 },
  { name: "VT", value: 90 },
  { name: "VA", value: 97 },
  { name: "WA", value: 100 },
  { name: "WV", value: 85 },
  { name: "WI", value: 93 },
  { name: "WY", value: 83 },
];

const chartConfig = {
  value: {
    label: "Coverage",
    colors: {
      light: ["#f3e8ff", "#d8b4fe", "#a855f7", "#6b21a8", "#3b0764"],
      dark: ["#3b0764", "#6b21a8", "#a855f7", "#d8b4fe", "#f3e8ff"],
    },
  },
} satisfies ChartConfig;

export function ZoomChoroplethMap() {
  return (
    <ChoroplethMap data={data} config={chartConfig} min={75} max={100} className="h-full w-full p-4">
      <ChoroplethMap.Legend />
      <ChoroplethMap.Tooltip valueFormatter={(value) => `${value}%`} />
      <ChoroplethMap.Regions roam borderWidth={0.8} />
    </ChoroplethMap>
  );
}
