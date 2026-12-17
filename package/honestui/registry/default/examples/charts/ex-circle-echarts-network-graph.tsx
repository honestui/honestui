"use client";

import { NetworkGraph, type ChartConfig } from "@/registry/default/charts/network-graph";

// Scenario: Magazine collaborators
const nodes = [
  { id: "Ada", group: "edit" },
  { id: "Ben", group: "edit" },
  { id: "Kim", group: "edit" },
  { id: "Sam", group: "photo" },
  { id: "Lea", group: "photo" },
  { id: "Ari", group: "design" },
  { id: "Jo", group: "design" },
  { id: "Max", group: "design" },
];

const links = [
  { source: "Ada", target: "Ben" },
  { source: "Ada", target: "Kim" },
  { source: "Ada", target: "Lea" },
  { source: "Ben", target: "Ari" },
  { source: "Kim", target: "Sam" },
  { source: "Sam", target: "Lea" },
  { source: "Lea", target: "Jo" },
  { source: "Ari", target: "Jo" },
  { source: "Ari", target: "Max" },
  { source: "Jo", target: "Max" },
  { source: "Max", target: "Ben" },
];

const chartConfig = {
  edit: { label: "Editorial", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
  photo: { label: "Photo", colors: { light: ["#d97706"], dark: ["#f59e0b"] } },
  design: { label: "Design", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
} satisfies ChartConfig;

export function CircleNetworkGraph() {
  return (
    <NetworkGraph nodes={nodes} links={links} config={chartConfig} layout="circular" className="h-full w-full p-4">
      <NetworkGraph.Legend />
      <NetworkGraph.Labels />
      <NetworkGraph.Tooltip />
      <NetworkGraph.Links curvature={0.24} color="source" />
      <NetworkGraph.Nodes size={18} />
    </NetworkGraph>
  );
}
