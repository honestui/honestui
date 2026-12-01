"use client"

import * as React from "react"

import { PromptSuggestions, type PromptSuggestion } from "@/registry/honest-ai/ai/prompt-suggestions"

const sampleSuggestions: PromptSuggestion[] = [
  { id: "a", label: "Why did the nightly export fail?" },
  { id: "b", label: "Compare last two deploys" },
  { id: "c", label: "List open incidents" },
  { id: "d", label: "Who owns the billing service?" },
  { id: "e", label: "Show slowest endpoints" },
]

/** One line that scrolls sideways, for a narrow composer. */
export default function PromptSuggestionsScroll() {
  const [chosen, setChosen] = React.useState("")

  return (
    <div className="flex w-full max-w-sm min-w-0 flex-col gap-[var(--hui-space-4)]">
      <PromptSuggestions layout="scroll" suggestions={sampleSuggestions} onSelect={(suggestion) => setChosen(suggestion.prompt)} />
      <p
        role="status"
        className="m-0 min-h-5 px-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)]"
      >
        {chosen && <>Sent: {chosen}</>}
      </p>
    </div>
  )
}
