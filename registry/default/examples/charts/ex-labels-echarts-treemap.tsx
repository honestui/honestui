"use client";

import { Treemap, type ChartConfig, type TreemapNode } from "@/registry/default/charts/treemap";

// Scenario: How a school's week is spent, with the legend naming the groups
const data: TreemapNode[] = [
  { name: "science", children: [{ name: "Biology", value: 8 }, { name: "Physics", value: 7 }, { name: "Chemistry", value: 6 }] },
  { name: "arts", children: [{ name: "Music", value: 6 }, { name: "Drama", value: 5 }, { name: "Art", value: 5 }] },
  { name: "language", children: [{ name: "English", value: 9 }, { name: "Spanish", value: 6 }] },
];

const chartConfig = {
  science: { label: "Sciences", colors: { light: ["#0d9488"], dark: ["#14b8a6"] } },
  arts: { label: "Arts", colors: { light: ["#db2777"], dark: ["#ec4899"] } },
  language: { label: "Languages", colors: { light: ["#4f46e5"], dark: ["#818cf8"] } },
} satisfies ChartConfig;

export function ExampleLabelsTreemap() {
  return (
    <Treemap data={data} config={chartConfig} className="h-full w-full p-4">
      <Treemap.Legend verticalAlign="top" align="left" variant="circle" />
      <Treemap.Tooltip valueFormatter={(value) => `${value} hours`} />
      <Treemap.Tiles showParentLabels={false} showValues={false} /> {/* [!code highlight] */}
    </Treemap>
  );
}
