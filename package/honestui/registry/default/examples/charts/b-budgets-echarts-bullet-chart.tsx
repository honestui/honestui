"use client";

import { BulletChart, type ChartConfig } from "@/registry/default/charts/bullet-chart";

// Scenario: Cloud spending against each team's budget, in thousands
const teams = [
  { team: "Platform", spent: 42.6, budget: 48, ranges: [36, 48, 60] },
  { team: "Data", spent: 37.9, budget: 32, ranges: [24, 32, 40] },
  { team: "Search", spent: 18.2, budget: 24, ranges: [18, 24, 30] },
  { team: "Mobile", spent: 9.4, budget: 12, ranges: [9, 12, 15] },
];

const chartConfig = {
  spent: { label: "Spent", colors: { light: ["#0a0a0a"], dark: ["#ffffff"] } },
  budget: { label: "Budget", colors: { light: ["#E43861"], dark: ["#E43861"] } },
} satisfies ChartConfig;

const SPENT = teams.reduce((sum, row) => sum + row.spent, 0);
const BUDGET = teams.reduce((sum, row) => sum + row.budget, 0);

export function BudgetsBulletChart() {
  return (
    <div className="flex h-full w-full flex-col p-4">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Cloud spending</span>
          <div className="flex items-baseline gap-2">
            <span className="text-primary text-2xl font-semibold tracking-tight sm:text-3xl">${SPENT.toFixed(1)}k</span>
            <span className="text-sm font-medium text-emerald-600 dark:text-emerald-500">
              {(((BUDGET - SPENT) / BUDGET) * 100).toFixed(1)}% under budget
            </span>
          </div>
        </div>
        <div className="text-muted-foreground flex flex-col items-end gap-1.5 pt-1 text-xs">
          <span className="flex items-center gap-2">
            <span aria-hidden className="bg-primary h-1 w-4.5" />
            Spent
          </span>
          <span className="flex items-center gap-2">
            <span aria-hidden className="h-3 w-0.5 bg-[#E43861]" />
            Budget
          </span>
        </div>
      </div>
      <BulletChart
        data={teams}
        config={chartConfig}
        labelDataKey="team"
        valueDataKey="spent"
        targetDataKey="budget"
        rangesDataKey="ranges"
        rangeLabels={["Under 75%", "Within budget", "Over budget"]}
        labelWidth={76}
        className="mt-4 min-h-44 w-full flex-1"
      >
        <BulletChart.Tooltip valueFormatter={(value) => `$${value}k`} />
        <BulletChart.Ranges />
        <BulletChart.Measure thickness={0.22} radius={0} />
        <BulletChart.Target length={0.9} />
      </BulletChart>
    </div>
  );
}
