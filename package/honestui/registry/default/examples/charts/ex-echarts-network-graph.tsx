"use client";

import { NetworkGraph, type ChartConfig } from "@/registry/default/charts/network-graph";

// Scenario: How a request travels through a service
const nodes = [
  { id: "Web", x: 0, y: 0, group: "clients" },
  { id: "Mobile", x: 0, y: 2, group: "clients" },
  { id: "Gateway", x: 1, y: 1, group: "services" },
  { id: "Auth", x: 2, y: 0, group: "services" },
  { id: "Orders", x: 2, y: 2, group: "services" },
  { id: "Users", x: 3, y: 0, group: "data" },
  { id: "Queue", x: 3, y: 2, group: "data" },
  { id: "Worker", x: 4, y: 1, group: "services" },
];

const links = [
  { source: "Web", target: "Gateway" },
  { source: "Mobile", target: "Gateway" },
  { source: "Gateway", target: "Auth" },
  { source: "Gateway", target: "Orders" },
  { source: "Auth", target: "Users" },
  { source: "Orders", target: "Queue" },
  { source: "Queue", target: "Worker" },
  { source: "Worker", target: "Users" },
];

const chartConfig = {
  clients: { label: "Clients", colors: { light: ["#2563eb"], dark: ["#3b82f6"] } },
  services: { label: "Services", colors: { light: ["#059669"], dark: ["#10b981"] } },
  data: { label: "Data", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
} satisfies ChartConfig;

export function ExampleNetworkGraph() {
  return (
    <NetworkGraph nodes={nodes} links={links} config={chartConfig} className="h-full w-full p-4">
      <NetworkGraph.Legend />
      <NetworkGraph.Tooltip />
      <NetworkGraph.Labels />
      <NetworkGraph.Links directed />
      <NetworkGraph.Nodes />
    </NetworkGraph>
  );
}
