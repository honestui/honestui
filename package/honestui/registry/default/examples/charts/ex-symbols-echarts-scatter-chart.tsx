"use client";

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

export function ExampleSymbolsScatterChart() {
  return (
    <ScatterChart
      data={data}
      config={chartConfig}
      xDataKey="trails"
      yDataKey="visitors"
      groupDataKey="plan"
      pointNameDataKey="park"
      className="h-full w-full p-4"
    >
      <ScatterChart.Grid />
      <ScatterChart.XAxis tickFormatter={(value) => `${value} km`} />
      <ScatterChart.YAxis tickFormatter={(value) => `${value}k`} />
      <ScatterChart.Legend />
      <ScatterChart.Tooltip
        xValueFormatter={(value) => `${value} km`}
        yValueFormatter={(value) => `${value}k`}
      />
      <ScatterChart.Scatter dataKey="city" symbol="circle" /> {/* [!code highlight] */}
      <ScatterChart.Scatter dataKey="state" symbol="triangle" symbolSize={12} /> {/* [!code highlight] */}
    </ScatterChart>
  );
}
