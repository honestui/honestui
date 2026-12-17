"use client";

import { NetworkGraph, type ChartConfig } from "@/registry/default/charts/network-graph";

// Scenario: Rail traffic
const nodes = [
  { id: "Union", x: 0, y: 1, group: "station", value: 5700 },
  { id: "Harbor", x: 1, y: 0, group: "station", value: 4400 },
  { id: "Park", x: 1, y: 2, group: "station", value: 1600 },
  { id: "Central", x: 2, y: 1, group: "station", value: 8200 },
  { id: "Hill", x: 3, y: 0, group: "station", value: 2500 },
  { id: "West", x: 3, y: 2, group: "station", value: 1200 },
];

const links = [
  { source: "Union", target: "Harbor", value: 3100 },
  { source: "Union", target: "Park", value: 700 },
  { source: "Union", target: "Central", value: 1900 },
  { source: "Park", target: "Central", value: 900 },
  { source: "Harbor", target: "Central", value: 1300 },
  { source: "Central", target: "Hill", value: 2500 },
  { source: "Central", target: "West", value: 1200 },
];

const chartConfig = {
  station: { label: "Riders", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
} satisfies ChartConfig;

export function WeightedNetworkGraph() {
  return (
    <NetworkGraph nodes={nodes} links={links} config={chartConfig} className="h-full w-full p-4">
      <NetworkGraph.Labels />
      <NetworkGraph.Tooltip />
      <NetworkGraph.Links scaleWidth color="source" strokeWidth={2.5} />
      <NetworkGraph.Nodes size={10} maxSize={44} />
    </NetworkGraph>
  );
}
