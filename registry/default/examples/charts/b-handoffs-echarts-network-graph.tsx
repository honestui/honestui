"use client";

import { NetworkGraph, type ChartConfig } from "@/registry/default/charts/network-graph";
import { useState } from "react";

// Scenario: Team handoffs
const nodes = [
  { id: "Intake", x: 0, y: 1, group: "start" },
  { id: "Sales", x: 1, y: 0, group: "sales" },
  { id: "Support", x: 1, y: 2, group: "work" },
  { id: "Setup", x: 2, y: 0, group: "work" },
  { id: "Success", x: 2, y: 2, group: "sales" },
  { id: "Billing", x: 3, y: 1, group: "sales" },
];

const links = [
  { source: "Intake", target: "Sales", value: 46 },
  { source: "Intake", target: "Support", value: 32 },
  { source: "Sales", target: "Setup", value: 22 },
  { source: "Support", target: "Success", value: 17 },
  { source: "Setup", target: "Billing", value: 21 },
  { source: "Success", target: "Billing", value: 8 },
  { source: "Sales", target: "Success", value: 16 },
];

const chartConfig = {
  start: { label: "Intake", colors: { light: ["#71717a"], dark: ["#a1a1aa"] } },
  sales: { label: "Accounts", colors: { light: ["#0d9488"], dark: ["#2dd4bf"] } },
  work: { label: "Service", colors: { light: ["#7c3aed"], dark: ["#8b5cf6"] } },
} satisfies ChartConfig;

export function HandoffsNetworkGraph() {
  const [circle, setCircle] = useState(false);
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-col gap-1">
          <span className="text-primary text-sm font-semibold tracking-tight sm:text-base">Ticket handoffs</span>
          <span className="text-muted-foreground text-xs">Transfers per week</span>
        </div>
        <div
          role="group"
          aria-label="Layout"
          className="bg-muted inline-flex shrink-0 gap-0.5 rounded-lg p-0.5 text-xs"
        >
          {[
            { value: false, label: "Flow" },
            { value: true, label: "Circle" },
          ].map(({ value, label }) => (
            <button
              key={label}
              type="button"
              value={String(value)}
              aria-pressed={circle === value}
              onClick={() => setCircle(value)}
              className="text-muted-foreground hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground focus-visible:ring-ring cursor-pointer rounded-md px-2.5 py-1 font-medium tabular-nums outline-none focus-visible:ring-2 aria-pressed:shadow-xs motion-safe:transition-colors"
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <NetworkGraph
        nodes={nodes}
        links={links}
        config={chartConfig}
        layout={circle ? "circular" : "fixed"}
        className="min-h-48 w-full flex-1"
      >
        <NetworkGraph.Labels />
        <NetworkGraph.Tooltip />
        <NetworkGraph.Links scaleWidth directed color="source" strokeWidth={1.6} />
        <NetworkGraph.Nodes size={20} />
      </NetworkGraph>
    </div>
  );
}
