"use client";

import { NetworkGraph, type ChartConfig } from "@/registry/default/charts/network-graph";

// Scenario: Loading

const chartConfig = {
  clients: { label: "Clients", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  services: { label: "Services", colors: { light: ["#059669"], dark: ["#10b981"] } },
  data: { label: "Data", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
} satisfies ChartConfig;

export function LoadingStateNetworkGraph() {
  return (
    <NetworkGraph nodes={[]} links={[]} config={chartConfig} isLoading className="h-full w-full p-4">
      <NetworkGraph.Tooltip />
      <NetworkGraph.Links />
      <NetworkGraph.Nodes />
    </NetworkGraph>
  );
}
