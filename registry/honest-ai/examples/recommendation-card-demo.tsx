"use client"

import * as React from "react"

import {
  RecommendationCard,
  type RecommendationOption,
} from "@/registry/honest-ai/ai/recommendation-card"

// Sample options.
const sampleOptions: RecommendationOption[] = [
  {
    id: "round-once",
    body: "This keeps the export in sync with the ledger. All 14 existing tests pass with the change.",
    summary: "Round once, after the sum",
    confidence: 3,
    confidenceLabel: "High confidence",
    actionLabel: "Apply the fix",
  },
  {
    id: "decimal",
    body: "This keeps arithmetic exact for whole cents. It also requires a change to the invoice schema.",
    summary: "Store amounts as integer cents",
    confidence: 2,
    confidenceLabel: "Needs review",
    actionLabel: "Draft the migration",
  },
  {
    id: "leave",
    body: "The changelog will explain the one-cent difference, but exported totals can still disagree with the ledger.",
    summary: "Leave it and document the drift",
    confidence: 0,
    confidenceLabel: "No evidence",
    actionLabel: "Write the note",
  },
]

/** This preview applies nothing. It shows the option your `onAccept` receives. */
export default function RecommendationCardDemo() {
  const [accepted, setAccepted] = React.useState("")

  return (
    <div className="flex w-full max-w-lg min-w-0 flex-col gap-[var(--hui-space-3)]">
      <RecommendationCard
        title="How should I fix the rounding drift?"
        options={sampleOptions}
        onAccept={(option) => setAccepted(option.id)}
      />
      <p
        role="status"
        className="m-0 empty:hidden text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)]"
      >
        {accepted ? `onAccept received “${accepted}”` : ""}
      </p>
    </div>
  )
}
