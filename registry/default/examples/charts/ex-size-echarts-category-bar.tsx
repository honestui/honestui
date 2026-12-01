"use client";

import { CategoryBar, type ChartConfig } from "@/registry/default/charts/category-bar";

// Scenario: One traffic split at three sizes
const data = [
  { source: "search", visits: 5200 },
  { source: "direct", visits: 3100 },
  { source: "social", visits: 1700 },
];

const chartConfig = {
  search: { label: "Search", colors: { light: ["#1d4ed8"], dark: ["#60a5fa"] } },
  direct: { label: "Direct", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
  social: { label: "Social", colors: { light: ["#d97706"], dark: ["#fbbf24"] } },
} satisfies ChartConfig;

const sizes = [
  { name: "Table cell", height: 4, gap: 1 },
  { name: "Card", height: 8, gap: 2 },
  { name: "Feature", height: 20, gap: 4 },
];

export function ExampleCategoryBarSize() {
  return (
    <div className="grid w-full max-w-md gap-5 text-xs">
      {sizes.map((size) => (
        <div key={size.name} className="grid grid-cols-[5rem_1fr] items-center gap-4">
          <span className="text-muted-foreground">{size.name}</span>
          <CategoryBar
            data={data}
            config={chartConfig}
            nameKey="source"
            valueKey="visits"
            height={size.height} // [!code highlight]
            gap={size.gap} // [!code highlight]
          />
        </div>
      ))}
    </div>
  );
}
