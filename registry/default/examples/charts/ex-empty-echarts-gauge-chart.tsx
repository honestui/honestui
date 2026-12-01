"use client";

import { GaugeChart, type ChartConfig } from "@/registry/default/charts/gauge-chart";

// Scenario: A sensor that has not reported yet
const chartConfig = {
  humidity: { label: "No reading yet", colors: { light: ["#0891b2"], dark: ["#22d3ee"] } },
} satisfies ChartConfig;

export function ExampleEmptyGaugeChart() {
  return (
    <GaugeChart
      className="h-full w-full p-4"
      value={null} // [!code highlight]
      dataKey="humidity"
      config={chartConfig}
      ariaLabel="Humidity: no reading yet"
    >
      <GaugeChart.Arc type="semi" thickness={16} />
      <GaugeChart.Center />
    </GaugeChart>
  );
}
