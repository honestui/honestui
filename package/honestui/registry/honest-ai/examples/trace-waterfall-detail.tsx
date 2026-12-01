"use client"

import { CodeView } from "@/registry/honest-ai/ai/code-view"
import { Markdown } from "@/registry/honest-ai/ai/markdown"
import { TraceWaterfall, type TraceSpan } from "@/registry/honest-ai/ai/trace-waterfall"

// Sample spans. The query is code and the answer is Markdown.
const spans: TraceSpan[] = [
  {
    id: "query",
    name: "run_query",
    kind: "tool",
    start: 0,
    end: 640,
    input: (
      <CodeView
        filename="query.sql"
        code={"select region, sum(amount) as revenue\nfrom invoices\ngroup by region"}
      />
    ),
    output: "3 rows",
    attributes: { database: "reporting", cached: false },
  },
  {
    id: "answer",
    name: "Write answer",
    kind: "llm",
    start: 700,
    end: 2200,
    tokens: { input: 410, output: 64 },
    output: <Markdown>{"**EMEA** led with $48,200, ahead of **AMER** at $41,900."}</Markdown>,
  },
]

export default function TraceWaterfallDetail() {
  return (
    <div className="w-full max-w-2xl min-w-0">
      <TraceWaterfall title="Revenue by region" spans={spans} defaultSelectedId="query" />
    </div>
  )
}
