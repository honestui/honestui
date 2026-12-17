"use client";

import { ChoroplethMap, type ChartConfig } from "@/registry/default/charts/choropleth-map";

// Scenario: Return rates
const data = [
  { name: "AL", value: 6 },
  { name: "AK", value: 8.8 },
  { name: "AZ", value: 5.2 },
  { name: "AR", value: 7.6 },
  { name: "CA", value: 2.8 },
  { name: "CO", value: 3.6 },
  { name: "CT", value: 4.4 },
  { name: "DE", value: 6.4 },
  { name: "DC", value: 3.2 },
  { name: "FL", value: 5.2 },
  { name: "GA", value: 4.8 },
  { name: "HI", value: 8.4 },
  { name: "ID", value: 6 },
  { name: "IL", value: 3.2 },
  { name: "IN", value: 4.8 },
  { name: "IA", value: 6 },
  { name: "KS", value: 6.4 },
  { name: "KY", value: 5.6 },
  { name: "LA", value: 8.4 },
  { name: "ME", value: 6.8 },
  { name: "MD", value: 3.6 },
  { name: "MA", value: 2.8 },
  { name: "MI", value: 5.2 },
  { name: "MN", value: 4.8 },
  { name: "MS", value: 8 },
  { name: "MO", value: 6 },
  { name: "MT", value: 9.6 },
  { name: "NE", value: 8 },
  { name: "NV", value: 4.8 },
  { name: "NH", value: 4 },
  { name: "NJ", value: 3.2 },
  { name: "NM", value: 8.4 },
  { name: "NY", value: 2.8 },
  { name: "NC", value: 4.8 },
  { name: "ND", value: 8.4 },
  { name: "OH", value: 4.8 },
  { name: "OK", value: 6 },
  { name: "OR", value: 4 },
  { name: "PA", value: 4 },
  { name: "RI", value: 5.2 },
  { name: "SC", value: 5.2 },
  { name: "SD", value: 8.4 },
  { name: "TN", value: 5.6 },
  { name: "TX", value: 5.2 },
  { name: "UT", value: 3.2 },
  { name: "VT", value: 6.4 },
  { name: "VA", value: 4.4 },
  { name: "WA", value: 3.6 },
  { name: "WV", value: 6.8 },
  { name: "WI", value: 4.4 },
  { name: "WY", value: 9.2 },
];

const chartConfig = {
  value: {
    label: "Orders returned",
    colors: {
      light: ["#f3e8ff", "#d8b4fe", "#a855f7", "#6b21a8", "#3b0764"],
      dark: ["#3b0764", "#6b21a8", "#a855f7", "#d8b4fe", "#f3e8ff"],
    },
  },
} satisfies ChartConfig;

const highest = [...data].sort((a, b) => b.value - a.value).slice(0, 4);
export function ReturnsChoroplethMap() {
  return (
    <div className="grid h-full w-full min-w-0 items-center gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_11rem] sm:gap-8">
      <ChoroplethMap
        data={data}
        config={chartConfig}
        min={0}
        max={12}
        className="h-44 min-w-0 w-full sm:h-full sm:min-h-56"
      >
        <ChoroplethMap.Legend />
        <ChoroplethMap.Tooltip valueFormatter={(value) => `${value}%`} />
        <ChoroplethMap.Regions />
      </ChoroplethMap>
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Return rates</span>
          <span className="text-muted-foreground text-xs">Highest four states</span>
        </div>
        <ol className="grid grid-cols-2 gap-x-5 gap-y-2 text-xs sm:grid-cols-1 sm:gap-y-2.5">
          {highest.map((row) => (
            <li key={row.name} className="flex items-center justify-between gap-2 tabular-nums">
              <span className="text-muted-foreground">{row.name}</span>
              <span className="text-primary font-medium">{row.value.toFixed(1)}%</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
