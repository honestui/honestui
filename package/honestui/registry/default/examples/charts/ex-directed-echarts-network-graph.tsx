"use client";

import { NetworkGraph, type ChartConfig } from "@/registry/default/charts/network-graph";

// Scenario: Data pipeline
const nodes = [
  { id: "Sales", x: 0, y: 0, group: "input" },
  { id: "Events", x: 0, y: 1, group: "input" },
  { id: "Ads", x: 0, y: 2, group: "input" },
  { id: "Clean", x: 1, y: 0.5, group: "process" },
  { id: "Join", x: 1, y: 1.5, group: "process" },
  { id: "Store", x: 2, y: 1, group: "storage" },
  { id: "Report", x: 3, y: 0.4, group: "output" },
  { id: "Alerts", x: 3, y: 1.6, group: "output" },
];

const links = [
  { source: "Sales", target: "Clean" },
  { source: "Events", target: "Clean" },
  { source: "Ads", target: "Join" },
  { source: "Clean", target: "Store" },
  { source: "Join", target: "Store" },
  { source: "Store", target: "Report" },
  { source: "Store", target: "Alerts" },
];

const chartConfig = {
  input: { label: "Source", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  process: { label: "Transform", colors: { light: ["#d97706"], dark: ["#f59e0b"] } },
  storage: { label: "Database", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
  output: { label: "Output", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
} satisfies ChartConfig;

export function DirectedNetworkGraph() {
  return (
    <NetworkGraph nodes={nodes} links={links} config={chartConfig} className="h-full w-full p-4">
      <NetworkGraph.Legend />
      <NetworkGraph.Labels />
      <NetworkGraph.Tooltip />
      <NetworkGraph.Links directed color="source" strokeWidth={2} />
      <NetworkGraph.Nodes shape="roundRect" size={18} />
    </NetworkGraph>
  );
}
