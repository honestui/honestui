"use client";

import { FunnelChart, type ChartConfig } from "@/registry/default/charts/funnel-chart";

// Scenario: A sales pipeline with only the won deals in color
const data = [
  { stage: "Leads", deals: 940 },
  { stage: "Qualified", deals: 610 },
  { stage: "Proposal", deals: 384 },
  { stage: "Won", deals: 172 },
];

const chartConfig = {
  deals: { label: "Deals", colors: { light: ["#94a3b8"], dark: ["#64748b"] } },
  Won: { label: "Won", colors: { light: ["#059669"], dark: ["#10b981"] } }, // [!code highlight]
} satisfies ChartConfig;

export function ExampleHighlightFunnelChart() {
  return (
    <FunnelChart data={data} config={chartConfig} nameKey="stage" dataKey="deals" className="h-full w-full p-4">
      <FunnelChart.Axis />
      <FunnelChart.Labels hideValue />
      <FunnelChart.Tooltip />
      <FunnelChart.Funnel showDropOff={false} radius={6} />
    </FunnelChart>
  );
}
