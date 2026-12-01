"use client";

import { BarList, type ChartConfig } from "@/registry/default/charts/bar-list";

// Scenario: A dashboard card with the most read documentation pages, each linked
const data = [
  { page: "Bar Chart", views: 5210, href: "/docs/charts/bar-chart/static" },
  { page: "Line Chart", views: 4875, href: "/docs/charts/line-chart/static" },
  { page: "Pie Chart", views: 2960, href: "/docs/charts/pie-chart/static" },
  { page: "Heatmap", views: 1744, href: "/docs/charts/heatmap/static" },
  { page: "Sparkline", views: 1308, href: "/docs/charts/sparkline/static" },
  { page: "Treemap", views: 921, href: "/docs/charts/treemap/static" },
];

const chartConfig = {
  views: { label: "Views", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
} satisfies ChartConfig;

export function ExampleBarListLinks() {
  return (
    <div className="bg-background grid w-full max-w-md gap-4 rounded-lg border p-4 text-xs">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-foreground text-sm font-medium">Most read pages</span>
        <span className="text-muted-foreground">Top 5 of {data.length}</span>
      </div>
      <BarList
        data={data}
        config={chartConfig}
        nameKey="page"
        valueKey="views"
        hrefKey="href" // [!code highlight]
        limit={5} // [!code highlight]
        ariaLabel="Five most read pages by views"
      />
    </div>
  );
}
