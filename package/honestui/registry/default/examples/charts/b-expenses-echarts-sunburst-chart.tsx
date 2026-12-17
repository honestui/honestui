"use client";

import { SunburstChart, type ChartConfig } from "@/registry/default/charts/sunburst-chart";

// Scenario: Conference expenses
const categories = [
  {
    name: "venue",
    children: [
      { name: "Hall", value: 8200 },
      { name: "Equipment", value: 2400 },
    ],
  },
  {
    name: "food",
    children: [
      { name: "Lunch", value: 5300 },
      { name: "Coffee", value: 2100 },
    ],
  },
  {
    name: "people",
    children: [
      { name: "Speakers", value: 3600 },
      { name: "Staff", value: 1100 },
    ],
  },
  {
    name: "other",
    children: [
      { name: "Print", value: 850 },
      { name: "Travel", value: 620 },
    ],
  },
];
const data = categories.map((row) => ({
  ...row,
  value: row.children.reduce((sum, child) => sum + child.value, 0),
}));

const chartConfig = {
  venue: { label: "Venue", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  food: { label: "Catering", colors: { light: ["#059669"], dark: ["#10b981"] } },
  people: { label: "People", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
  other: { label: "Other", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
} satisfies ChartConfig;

export function ExpensesSunburstChart() {
  return (
    <div className="grid h-full w-full min-w-0 items-center gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_11rem] sm:gap-8">
      <SunburstChart data={data} config={chartConfig} className="h-44 w-full sm:h-full sm:min-h-56">
        <SunburstChart.Tooltip valueFormatter={(value) => `$${value}`} />
        <SunburstChart.Center label="Costs" valueFormatter={(value) => `$${value.toLocaleString()}`} />
        <SunburstChart.Rings innerRadius={46} />
      </SunburstChart>
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-col gap-1">
          <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Event costs</span>
          <span className="text-muted-foreground text-xs">USD by category</span>
        </div>
        <ul className="grid grid-cols-2 gap-x-5 gap-y-2 text-xs sm:grid-cols-1 sm:gap-y-2.5">
          {data.map((item) => (
            <li className="flex items-center justify-between gap-2 tabular-nums" key={item.name}>
              <span className="text-muted-foreground flex items-center gap-2">
                <span
                  aria-hidden
                  className="size-2.5 rounded-[3px] bg-[var(--swatch)] dark:bg-[var(--swatch-dark)]"
                  style={
                    {
                      "--swatch": chartConfig[item.name as keyof typeof chartConfig].colors.light[0],
                      "--swatch-dark": chartConfig[item.name as keyof typeof chartConfig].colors.dark[0],
                    } as React.CSSProperties
                  }
                />
                {chartConfig[item.name as keyof typeof chartConfig].label}
              </span>
              <span className="text-primary font-medium">${item.value.toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
