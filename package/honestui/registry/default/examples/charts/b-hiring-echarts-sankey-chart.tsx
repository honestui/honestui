"use client";

import { SankeyChart, type ChartConfig } from "@/registry/default/charts/sankey-chart";

// Scenario: Where new colleagues came from and the teams they joined, top to bottom
const flows = [
  { source: "Referral", team: "Engineering", people: 14 },
  { source: "Referral", team: "Design", people: 5 },
  { source: "Job board", team: "Engineering", people: 7 },
  { source: "Job board", team: "Sales", people: 9 },
  { source: "Job board", team: "Support", people: 6 },
  { source: "Agency", team: "Sales", people: 4 },
  { source: "Agency", team: "Design", people: 2 },
];

const chartConfig = {
  Referral: { label: "Referral", colors: { light: ["#0f766e"], dark: ["#2dd4bf"] } },
  "Job board": { label: "Job board", colors: { light: ["#65a30d"], dark: ["#a3e635"] } },
  Agency: { label: "Agency", colors: { light: ["#ca8a04"], dark: ["#facc15"] } },
  Engineering: { label: "Engineering", colors: { light: ["#18181b"], dark: ["#fafafa"] } },
  Design: { label: "Design", colors: { light: ["#18181b"], dark: ["#fafafa"] } },
  Sales: { label: "Sales", colors: { light: ["#18181b"], dark: ["#fafafa"] } },
  Support: { label: "Support", colors: { light: ["#18181b"], dark: ["#fafafa"] } },
} satisfies ChartConfig;

const TOTAL = flows.reduce((sum, { people }) => sum + people, 0);

export function HiringSankeyChart() {
  return (
    <div className="flex h-full w-full flex-col p-4">
      <div className="flex flex-col items-center gap-1 text-center">
        <span className="text-primary text-3xl font-semibold tracking-tight">{TOTAL} new colleagues</span>
        <span className="text-muted-foreground text-xs">How they found us, and where they work now</span>
      </div>
      <SankeyChart
        data={flows}
        config={chartConfig}
        sourceKey="source"
        targetKey="team"
        valueKey="people"
        orient="vertical"
        className="mt-4 min-h-60 w-full flex-1"
      >
        <SankeyChart.Labels />
        <SankeyChart.Tooltip valueFormatter={(value) => `${value} people`} />
        <SankeyChart.Links color="source" opacity={0.3} />
        <SankeyChart.Nodes width={5} gap={28} radius={3} />
      </SankeyChart>
    </div>
  );
}
