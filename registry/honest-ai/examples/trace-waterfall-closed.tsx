"use client"

import { TraceWaterfall, type TraceSpan } from "@/registry/honest-ai/ai/trace-waterfall"

// Sample spans: two agents that ran at the same time.
const spans: TraceSpan[] = [
  {
    id: "billing",
    name: "Billing agent",
    kind: "agent",
    start: 0,
    end: 4200,
    children: [
      { id: "billing-read", name: "Read invoices", kind: "tool", start: 100, end: 2400, tokens: { input: 320 } },
      { id: "billing-check", name: "Check totals", kind: "llm", start: 2500, end: 4100, tokens: { input: 1840, output: 210 } },
    ],
  },
  {
    id: "support",
    name: "Support agent",
    kind: "agent",
    start: 300,
    end: 2900,
    children: [
      { id: "support-search", name: "Search tickets", kind: "retrieval", start: 400, end: 1500 },
      {
        id: "support-tag",
        name: "Tag tickets",
        kind: "tool",
        start: 1600,
        end: 2800,
        status: "error",
        error: "The ticket system is read only until 6:00 PM.",
      },
    ],
  },
  { id: "report", name: "Write the report", kind: "llm", start: 4300, end: 6100, tokens: { input: 2100, output: 460 } },
]

export default function TraceWaterfallClosed() {
  return (
    <div className="w-full max-w-2xl min-w-0">
      <TraceWaterfall title="Month-end review" spans={spans} defaultExpanded={[]} />
    </div>
  )
}
