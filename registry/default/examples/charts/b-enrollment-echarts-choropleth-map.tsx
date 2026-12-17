"use client";

import { ChoroplethMap, type ChartConfig } from "@/registry/default/charts/choropleth-map";

// Scenario: Enrollment change
const data = [
  { name: "AL", value: -1.6 },
  { name: "AK", value: -5.4 },
  { name: "AZ", value: 3.6 },
  { name: "AR", value: -2.4 },
  { name: "CA", value: 5.8 },
  { name: "CO", value: 6 },
  { name: "CT", value: 3.2 },
  { name: "DE", value: 1 },
  { name: "DC", value: 6 },
  { name: "FL", value: 0.8 },
  { name: "GA", value: 3.4 },
  { name: "HI", value: -2 },
  { name: "ID", value: -1.6 },
  { name: "IL", value: 5.8 },
  { name: "IN", value: 4.4 },
  { name: "IA", value: 0.8 },
  { name: "KS", value: -1.4 },
  { name: "KY", value: 2 },
  { name: "LA", value: -4.8 },
  { name: "ME", value: 0.2 },
  { name: "MD", value: 5.2 },
  { name: "MA", value: 5.6 },
  { name: "MI", value: 2.6 },
  { name: "MN", value: 5.2 },
  { name: "MS", value: -5.6 },
  { name: "MO", value: 0.2 },
  { name: "MT", value: -5.2 },
  { name: "NE", value: -3.2 },
  { name: "NV", value: 1.8 },
  { name: "NH", value: 5.2 },
  { name: "NJ", value: 5.6 },
  { name: "NM", value: -3 },
  { name: "NY", value: 6.8 },
  { name: "NC", value: 1.6 },
  { name: "ND", value: -3.8 },
  { name: "OH", value: 5.2 },
  { name: "OK", value: -1.6 },
  { name: "OR", value: 4.2 },
  { name: "PA", value: 6 },
  { name: "RI", value: 2.4 },
  { name: "SC", value: 1 },
  { name: "SD", value: -3.6 },
  { name: "TN", value: 0.8 },
  { name: "TX", value: 3.4 },
  { name: "UT", value: 6 },
  { name: "VT", value: -1.6 },
  { name: "VA", value: 4.2 },
  { name: "WA", value: 7.6 },
  { name: "WV", value: -3.2 },
  { name: "WI", value: 3.4 },
  { name: "WY", value: -4.4 },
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

const increases = data.filter((row) => row.value > 0).length;
const decreases = data.filter((row) => row.value < 0).length;
export function EnrollmentChoroplethMap() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-start gap-x-6 gap-y-2 sm:gap-x-10">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Increased</span>
          <span className="text-primary text-lg font-semibold tracking-tight tabular-nums sm:text-xl">
            {increases}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Unchanged</span>
          <span className="text-primary text-lg font-semibold tracking-tight tabular-nums sm:text-xl">
            {data.length - increases - decreases}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Decreased</span>
          <span className="text-primary text-lg font-semibold tracking-tight tabular-nums sm:text-xl">
            {decreases}
          </span>
        </div>
      </div>
      <ChoroplethMap data={data} config={chartConfig} min={-10} max={10} className="min-h-48 w-full flex-1">
        <ChoroplethMap.Legend />
        <ChoroplethMap.Tooltip valueFormatter={(value) => `${value} pp`} />
        <ChoroplethMap.Regions />
      </ChoroplethMap>
    </div>
  );
}
