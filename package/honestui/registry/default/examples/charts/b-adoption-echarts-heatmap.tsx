"use client";

import { Heatmap, type ChartConfig } from "@/registry/default/charts/heatmap";

// Scenario: The share of accounts on each plan that use each feature
const PLANS = ["Free", "Plus", "Team", "Pro"];
const features: Record<string, number[]> = {
  Search: [84, 91, 94, 96],
  Comments: [42, 63, 81, 88],
  Views: [18, 37, 62, 79],
  Rules: [4, 16, 41, 68],
  Audit: [0, 0, 12, 49],
};

const data = Object.entries(features).flatMap(([feature, shares]) =>
  shares.map((share, index) => ({ feature, plan: PLANS[index], share })),
);

const chartConfig = {
  share: {
    label: "Accounts",
    colors: { light: ["#fff7ed", "#fdba74", "#ec4899", "#7c3aed"], dark: ["#2a1a12", "#9a3412", "#db2777", "#a78bfa"] },
  },
} satisfies ChartConfig;

const percent = (value: number) => `${value}%`;

export function AdoptionHeatmap() {
  return (
    <div className="flex h-full w-full flex-col p-4">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-primary text-base font-semibold tracking-tight sm:text-lg">Feature use by plan</span>
        <span className="text-muted-foreground text-xs">Share of accounts</span>
      </div>
      <Heatmap
        data={data}
        config={chartConfig}
        xDataKey="plan"
        yDataKey="feature"
        valueDataKey="share"
        min={0}
        max={100}
        className="mt-4 min-h-60 w-full flex-1"
      >
        <Heatmap.XAxis />
        <Heatmap.YAxis />
        <Heatmap.Tooltip variant="frosted-glass" valueFormatter={percent} />
        <Heatmap.Cells radius={10} gap={6} showValues valueFormatter={percent} />
      </Heatmap>
    </div>
  );
}
