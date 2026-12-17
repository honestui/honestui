"use client";

import { ChoroplethMap, type ChartConfig } from "@/registry/default/charts/choropleth-map";

// Scenario: Change in average travel time
const data = [
  { name: "AL", value: -1 },
  { name: "AK", value: -7 },
  { name: "AZ", value: 3 },
  { name: "AR", value: -2 },
  { name: "CA", value: 7 },
  { name: "CO", value: 6 },
  { name: "CT", value: 5 },
  { name: "DE", value: 1 },
  { name: "DC", value: 6 },
  { name: "FL", value: 2 },
  { name: "GA", value: 4 },
  { name: "HI", value: -4 },
  { name: "ID", value: -1 },
  { name: "IL", value: 7 },
  { name: "IN", value: 4 },
  { name: "IA", value: 2 },
  { name: "KS", value: -2 },
  { name: "KY", value: 1 },
  { name: "LA", value: -5 },
  { name: "ME", value: 0 },
  { name: "MD", value: 5 },
  { name: "MA", value: 8 },
  { name: "MI", value: 3 },
  { name: "MN", value: 5 },
  { name: "MS", value: -6 },
  { name: "MO", value: 0 },
  { name: "MT", value: -8 },
  { name: "NE", value: -3 },
  { name: "NV", value: 2 },
  { name: "NH", value: 5 },
  { name: "NJ", value: 8 },
  { name: "NM", value: -4 },
  { name: "NY", value: 7 },
  { name: "NC", value: 3 },
  { name: "ND", value: -5 },
  { name: "OH", value: 5 },
  { name: "OK", value: -1 },
  { name: "OR", value: 5 },
  { name: "PA", value: 6 },
  { name: "RI", value: 4 },
  { name: "SC", value: 1 },
  { name: "SD", value: -6 },
  { name: "TN", value: 2 },
  { name: "TX", value: 4 },
  { name: "UT", value: 6 },
  { name: "VT", value: -1 },
  { name: "VA", value: 5 },
  { name: "WA", value: 8 },
  { name: "WV", value: -3 },
  { name: "WI", value: 4 },
  { name: "WY", value: -7 },
];

const chartConfig = {
  value: {
    label: "Change",
    colors: {
      light: ["#b45309", "#fbbf24", "#fef3c7", "#99f6e4", "#0f766e"],
      dark: ["#f59e0b", "#92400e", "#3f3f46", "#0f766e", "#5eead4"],
    },
  },
} satisfies ChartConfig;

export function ChangeChoroplethMap() {
  return (
    <ChoroplethMap data={data} config={chartConfig} min={-10} max={10} className="h-full w-full p-4">
      <ChoroplethMap.Legend />
      <ChoroplethMap.Tooltip valueFormatter={(value) => `${value} min`} />
      <ChoroplethMap.Regions />
    </ChoroplethMap>
  );
}
