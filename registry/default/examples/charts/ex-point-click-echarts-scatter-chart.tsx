"use client";

import { useState } from "react";
import { ScatterChart, type ChartConfig } from "@/registry/default/charts/scatter-chart";

// Scenario: Trail length and monthly visitors by park (sample data)
const data = [
  { park: "Riverside", plan: "city", trails: 12, visitors: 48 },
  { park: "Hillcrest", plan: "city", trails: 18, visitors: 55 },
  { park: "Oak Hollow", plan: "city", trails: 25, visitors: 74 },
  { park: "Lakeview", plan: "city", trails: 31, visitors: 69 },
  { park: "Pine Ridge", plan: "state", trails: 38, visitors: 58 },
  { park: "Granite Pass", plan: "state", trails: 46, visitors: 82 },
  { park: "Cedar Falls", plan: "state", trails: 55, visitors: 77 },
  { park: "Eagle Point", plan: "state", trails: 63, visitors: 96 },
];

const chartConfig = {
  city: { label: "City parks", colors: { light: ["#2563eb"], dark: ["#60a5fa"] } },
  state: { label: "State parks", colors: { light: ["#ea580c"], dark: ["#fb923c"] } },
} satisfies ChartConfig;

export function ExamplePointClickScatterChart() {
  const [park, setPark] = useState("Granite Pass");
  const current = data.find((row) => row.park === park) ?? data[0];

  return (
    <div className="flex h-full w-full flex-col gap-2 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <label className="text-muted-foreground flex items-center gap-2">
          Park
          <select
            value={park}
            onChange={(event) => setPark(event.target.value)}
            className="border-border bg-background text-foreground rounded-md border px-2 py-1"
          >
            {data.map((row) => (
              <option key={row.park}>{row.park}</option>
            ))}
          </select>
        </label>
        <p aria-live="polite" className="text-foreground m-0">
          {current.trails} km of trails, {current.visitors}k visitors a month
        </p>
      </div>
      <ScatterChart
        data={data}
        config={chartConfig}
        xDataKey="trails"
        yDataKey="visitors"
        groupDataKey="plan"
        pointNameDataKey="park"
        className="min-h-0 w-full flex-1"
        onPointClick={(point) => setPark(point.datum.park)} // [!code highlight]
      >
        <ScatterChart.Grid />
        <ScatterChart.XAxis tickFormatter={(value) => `${value} km`} />
        <ScatterChart.YAxis tickFormatter={(value) => `${value}k`} />
        <ScatterChart.Tooltip />
        <ScatterChart.Scatter dataKey="city" isClickable /> {/* [!code highlight] */}
        <ScatterChart.Scatter dataKey="state" isClickable /> {/* [!code highlight] */}
        <ScatterChart.ReferenceDot
          x={current.trails}
          y={current.visitors}
          label={current.park}
          labelPosition="left"
          size={14}
          extendDomain={false}
        />
      </ScatterChart>
    </div>
  );
}
