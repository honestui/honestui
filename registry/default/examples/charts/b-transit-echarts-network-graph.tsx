"use client";

import { NetworkGraph, type ChartConfig } from "@/registry/default/charts/network-graph";

// Scenario: Transit links
const nodes = [
  { id: "Harbor", x: 0, y: 0, group: "north", value: 320 },
  { id: "Pier", x: 1, y: 0, group: "north", value: 540 },
  { id: "Union", x: 2, y: 1, group: "center", value: 1550 },
  { id: "Park", x: 3, y: 0, group: "north", value: 890 },
  { id: "Hill", x: 4, y: 0, group: "north", value: 300 },
  { id: "Elm", x: 0, y: 2, group: "south", value: 416 },
  { id: "West", x: 1, y: 2, group: "south", value: 637 },
  { id: "East", x: 3, y: 2, group: "south", value: 533 },
  { id: "Bay", x: 4, y: 2, group: "south", value: 210 },
];

const links = [
  { source: "Harbor", target: "Pier" },
  { source: "Pier", target: "Union" },
  { source: "Park", target: "Union" },
  { source: "Hill", target: "Park" },
  { source: "Elm", target: "West" },
  { source: "West", target: "Union" },
  { source: "East", target: "Union" },
  { source: "Bay", target: "East" },
];

const chartConfig = {
  north: { label: "North", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  center: { label: "Transfer", colors: { light: ["#18181b"], dark: ["#fafafa"] } },
  south: { label: "South", colors: { light: ["#ea580c"], dark: ["#f97316"] } },
} satisfies ChartConfig;

const entries = nodes.reduce((sum, node) => sum + node.value, 0);
export function TransitNetworkGraph() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground text-xs">Daily entries</span>
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-primary text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
              {entries.toLocaleString()}
            </span>
          </div>
        </div>
        <span className="text-muted-foreground text-xs">{nodes.length} stations</span>
      </div>
      <NetworkGraph nodes={nodes} links={links} config={chartConfig} className="min-h-48 w-full flex-1">
        <NetworkGraph.Legend variant="circle" />
        <NetworkGraph.Labels />
        <NetworkGraph.Tooltip />
        <NetworkGraph.Links color="source" strokeWidth={3} />
        <NetworkGraph.Nodes size={9} maxSize={34} />
      </NetworkGraph>
    </div>
  );
}
