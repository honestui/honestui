"use client";

import { ChoroplethMap, type ChartConfig } from "@/registry/default/charts/choropleth-map";

// Scenario: On-time deliveries by state
const data = [
  { name: "AL", value: 88 },
  { name: "AK", value: 82 },
  { name: "AZ", value: 92 },
  { name: "AR", value: 87 },
  { name: "CA", value: 96 },
  { name: "CO", value: 95 },
  { name: "CT", value: 94 },
  { name: "DE", value: 90 },
  { name: "DC", value: 95 },
  { name: "FL", value: 91 },
  { name: "GA", value: 93 },
  { name: "HI", value: 85 },
  { name: "ID", value: 88 },
  { name: "IL", value: 96 },
  { name: "IN", value: 93 },
  { name: "IA", value: 91 },
  { name: "KS", value: 87 },
  { name: "KY", value: 90 },
  { name: "LA", value: 84 },
  { name: "ME", value: 89 },
  { name: "MD", value: 94 },
  { name: "MA", value: 97 },
  { name: "MI", value: 92 },
  { name: "MN", value: 94 },
  { name: "MS", value: 83 },
  { name: "MO", value: 89 },
  { name: "MT", value: 81 },
  { name: "NE", value: 86 },
  { name: "NV", value: 91 },
  { name: "NH", value: 94 },
  { name: "NJ", value: 97 },
  { name: "NM", value: 85 },
  { name: "NY", value: 96 },
  { name: "NC", value: 92 },
  { name: "ND", value: 84 },
  { name: "OH", value: 94 },
  { name: "OK", value: 88 },
  { name: "OR", value: 94 },
  { name: "PA", value: 95 },
  { name: "RI", value: 93 },
  { name: "SC", value: 90 },
  { name: "SD", value: 83 },
  { name: "TN", value: 91 },
  { name: "TX", value: 93 },
  { name: "UT", value: 95 },
  { name: "VT", value: 88 },
  { name: "VA", value: 94 },
  { name: "WA", value: 97 },
  { name: "WV", value: 86 },
  { name: "WI", value: 93 },
  { name: "WY", value: 82 },
];

const chartConfig = {
  value: {
    label: "On time",
    colors: {
      light: ["#dbeafe", "#93c5fd", "#3b82f6", "#1d4ed8", "#1e3a8a"],
      dark: ["#172554", "#1e40af", "#2563eb", "#60a5fa", "#bfdbfe"],
    },
  },
} satisfies ChartConfig;

export function ExampleChoroplethMap() {
  return (
    <ChoroplethMap data={data} config={chartConfig} min={80} max={100} className="h-full w-full p-4">
      <ChoroplethMap.Legend />
      <ChoroplethMap.Tooltip valueFormatter={(value) => `${value}%`} />
      <ChoroplethMap.Regions />
    </ChoroplethMap>
  );
}
