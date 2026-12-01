"use client";

import { BarList, type ChartConfig } from "@/registry/default/charts/bar-list";

// Scenario: Support hours booked per weekday, out of a 40-hour team capacity
const data = [
  { day: "Monday", hours: 34 },
  { day: "Tuesday", hours: 38 },
  { day: "Wednesday", hours: 27 },
  { day: "Thursday", hours: 31 },
  { day: "Friday", hours: 18 },
];

const chartConfig = {
  hours: { label: "Booked hours", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
} satisfies ChartConfig;

export function ExampleBarListOrder() {
  return (
    <BarList
      data={data}
      config={chartConfig}
      nameKey="day"
      valueKey="hours"
      nameLabel="Day"
      valueLabel="Booked of 40 h"
      sortOrder="none" // [!code highlight]
      max={40} // [!code highlight]
      valueFormatter={(value) => `${value} h`}
      className="w-full max-w-md"
    />
  );
}
