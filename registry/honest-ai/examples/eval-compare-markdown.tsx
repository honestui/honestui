"use client"

import { EvalCompare, type EvalCandidate, type EvalMetric } from "@/registry/honest-ai/ai/eval-compare"
import { Markdown } from "@/registry/honest-ai/ai/markdown"

const metrics: EvalMetric[] = [
  { key: "score", label: "Reviewer score", better: "higher", format: (v) => `${v} of 5` },
  { key: "latency", label: "Time to answer", better: "lower", format: (v) => `${v} s` },
]

// The second answer has not been reviewed yet, so its score is empty.
const candidates: EvalCandidate[] = [
  {
    id: "short",
    label: "Short answer",
    output: "Go to **Settings**, open **Members**, and choose **Invite**.",
    metrics: { score: 4, latency: 1.2 },
  },
  {
    id: "steps",
    label: "Numbered steps",
    output: "1. Go to **Settings**.\n2. Open **Members**.\n3. Choose **Invite** and enter an email.",
    metrics: { score: null, latency: 1.6 },
  },
]

/** Results are fixed sample data; no model runs here. */
export default function EvalCompareMarkdown() {
  return (
    <EvalCompare
      className="max-w-3xl"
      prompt="How do I invite a teammate?"
      candidates={candidates}
      metrics={metrics}
      renderOutput={(candidate) => <Markdown>{candidate.output}</Markdown>}
    />
  )
}
