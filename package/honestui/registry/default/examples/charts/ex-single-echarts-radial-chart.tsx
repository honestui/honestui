"use client";

import { RadialChart, type ChartConfig } from "@/registry/default/charts/radial-chart";

// Scenario: Course progress as one ring
const data = [{ course: "lessons", percent: 68 }];

const chartConfig = {
  percent: { label: "Complete" },
  lessons: { label: "Course complete", colors: { light: ["#059669"], dark: ["#34d399"] } },
} satisfies ChartConfig;

export function ExampleSingleRadialChart() {
  return (
    <RadialChart
      className="h-full w-full p-4"
      data={data}
      dataKey="percent"
      nameKey="course"
      config={chartConfig}
      max={100}
      innerRadius="78%"
      ariaLabel="Course 68% complete"
    >
      <RadialChart.Bar />
      <RadialChart.Center valueFormatter={(value) => `${value}%`} /> {/* [!code highlight] */}
    </RadialChart>
  );
}
