"use client";

import { FunnelChart, type ChartConfig } from "@/registry/default/charts/funnel-chart";

// Scenario: Grant applications in shades of one color, from submitted to funded
const stages = [
  { stage: "Submitted", applications: 186 },
  { stage: "Eligible", applications: 142 },
  { stage: "Reviewed", applications: 88 },
  { stage: "Shortlisted", applications: 34 },
  { stage: "Funded", applications: 19 },
];

const chartConfig = {
  applications: { label: "Applications", colors: { light: ["#0a0a0a"], dark: ["#ffffff"] } },
  Submitted: { label: "Submitted", colors: { light: ["#d4d4d4"], dark: ["#3f3f3f"] } },
  Eligible: { label: "Eligible", colors: { light: ["#a3a3a3"], dark: ["#636363"] } },
  Reviewed: { label: "Reviewed", colors: { light: ["#737373"], dark: ["#8a8a8a"] } },
  Shortlisted: { label: "Shortlisted", colors: { light: ["#404040"], dark: ["#bebebe"] } },
  Funded: { label: "Funded", colors: { light: ["#0a0a0a"], dark: ["#ffffff"] } },
} satisfies ChartConfig;

export function GrantsFunnelChart() {
  return (
    <div className="flex h-full w-full flex-col p-4">
      <div className="flex items-center justify-between gap-4">
        <span className="text-primary text-xl font-semibold tracking-tight sm:text-3xl">1 in 10 was funded</span>
        <span className="bg-primary text-background shrink-0 rounded-full px-3 py-1 text-xs font-medium tabular-nums">
          19 of 186
        </span>
      </div>
      <FunnelChart
        data={stages}
        config={chartConfig}
        nameKey="stage"
        dataKey="applications"
        layout="horizontal"
        className="mt-4 min-h-48 w-full flex-1"
      >
        <FunnelChart.Axis />
        <FunnelChart.Labels hideValue />
        <FunnelChart.Tooltip />
        <FunnelChart.Funnel radius={4} showDropOff={false} />
      </FunnelChart>
    </div>
  );
}
