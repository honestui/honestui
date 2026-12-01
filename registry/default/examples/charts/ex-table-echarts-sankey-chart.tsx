"use client";

import { SankeyChart, type ChartConfig } from "@/registry/default/charts/sankey-chart";

// Scenario: Support tickets by channel and outcome, with the same flows in a table
const data = [
  { channel: "Email", outcome: "Solved", tickets: 310 },
  { channel: "Email", outcome: "Escalated", tickets: 90 },
  { channel: "Chat", outcome: "Solved", tickets: 260 },
  { channel: "Chat", outcome: "Escalated", tickets: 40 },
  { channel: "Phone", outcome: "Solved", tickets: 70 },
  { channel: "Phone", outcome: "Escalated", tickets: 80 },
];

const chartConfig = {
  Email: { label: "Email", colors: { light: ["#2563eb"], dark: ["#60a5fa"] } },
  Chat: { label: "Chat", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
  Phone: { label: "Phone", colors: { light: ["#d97706"], dark: ["#fbbf24"] } },
  Solved: { label: "Solved", colors: { light: ["#64748b"], dark: ["#94a3b8"] } },
  Escalated: { label: "Escalated", colors: { light: ["#e11d48"], dark: ["#fb7185"] } },
} satisfies ChartConfig;

export function ExampleTableSankeyChart() {
  return (
    <div className="grid w-full max-w-2xl items-center gap-6 p-4 text-xs sm:grid-cols-[1fr_13rem]">
      <SankeyChart
        data={data}
        config={chartConfig}
        sourceKey="channel"
        targetKey="outcome"
        valueKey="tickets"
        className="h-64 w-full"
      >
        <SankeyChart.Labels showValues />
        <SankeyChart.Tooltip />
        <SankeyChart.Links />
        <SankeyChart.Nodes />
      </SankeyChart>
      <table className="w-full">
        <caption className="sr-only">Tickets by channel and outcome</caption>
        <thead>
          <tr className="text-muted-foreground border-b text-left">
            <th className="pb-2 font-medium">Channel</th>
            <th className="pb-2 font-medium">Outcome</th>
            <th className="pb-2 text-right font-medium">Tickets</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={`${row.channel}-${row.outcome}`} className="border-b last:border-0">
              <td className="py-2">{row.channel}</td>
              <td className="py-2">{row.outcome}</td>
              <td className="py-2 text-right font-mono tabular-nums">{row.tickets}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
