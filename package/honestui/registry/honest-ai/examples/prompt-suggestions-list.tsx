"use client"

import * as React from "react"

import { PromptSuggestions, type PromptSuggestion } from "@/registry/honest-ai/ai/prompt-suggestions"

const sampleSuggestions: PromptSuggestion[] = [
  { id: "a", label: "Walk me through setting up SSO" },
  { id: "b", label: "Explain how usage is billed" },
  { id: "c", label: "Help me invite my team" },
]

/** Full-width rows, for longer prompts. */
export default function PromptSuggestionsList() {
  const [chosen, setChosen] = React.useState("")

  return (
    <div className="flex w-full max-w-md min-w-0 flex-col gap-[var(--hui-space-4)]">
      <PromptSuggestions layout="list" suggestions={sampleSuggestions} onSelect={(suggestion) => setChosen(suggestion.prompt)} />
      <p
        role="status"
        className="m-0 min-h-5 px-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)]"
      >
        {chosen && <>Sent: {chosen}</>}
      </p>
    </div>
  )
}
