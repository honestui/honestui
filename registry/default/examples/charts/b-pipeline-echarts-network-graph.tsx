"use client";

import { NetworkGraph, type ChartConfig } from "@/registry/default/charts/network-graph";

// Scenario: Build dependencies
const nodes = [
  { id: "Tokens", x: 0, y: 1, group: "source" },
  { id: "Icons", x: 0, y: 0, group: "source" },
  { id: "Theme", x: 1, y: 1, group: "source" },
  { id: "Core", x: 1, y: 0, group: "source" },
  { id: "UI", x: 2, y: 0.5, group: "build" },
  { id: "Site", x: 3, y: 0, group: "app" },
  { id: "Docs", x: 3, y: 1, group: "app" },
];

const links = [
  { source: "Tokens", target: "Theme" },
  { source: "Icons", target: "Core" },
  { source: "Core", target: "UI" },
  { source: "Theme", target: "UI" },
  { source: "UI", target: "Site" },
  { source: "UI", target: "Docs" },
];

const chartConfig = {
  source: { label: "Packages", colors: { light: ["#475569"], dark: ["#94a3b8"] } },
  build: { label: "Shared", colors: { light: ["#4f46e5"], dark: ["#818cf8"] } },
  app: { label: "Apps", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
} satisfies ChartConfig;

export function PipelineNetworkGraph() {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Build order</span>
        <span className="text-muted-foreground text-xs">
          {nodes.length} jobs · {links.length} dependencies
        </span>
      </div>
      <NetworkGraph nodes={nodes} links={links} config={chartConfig} className="min-h-44 w-full flex-1">
        <NetworkGraph.Legend />
        <NetworkGraph.Labels />
        <NetworkGraph.Tooltip />
        <NetworkGraph.Links directed />
        <NetworkGraph.Nodes size={20} />
      </NetworkGraph>
      <div className="text-muted-foreground border-border border-t pt-3 text-xs leading-5">
        Both apps wait for the shared UI package.
      </div>
    </div>
  );
}
