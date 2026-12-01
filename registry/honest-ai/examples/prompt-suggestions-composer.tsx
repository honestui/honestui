"use client"

import * as React from "react"

import { PromptBar } from "@/registry/honest-ai/ai/prompt-bar"
import { PromptSuggestions, type PromptSuggestion } from "@/registry/honest-ai/ai/prompt-suggestions"

const REPLY_MILLISECONDS = 4000

const sampleSuggestions: PromptSuggestion[] = [
  { id: "late", label: "Find late invoices", prompt: "Which invoices are more than 30 days late?" },
  { id: "trend", label: "Chart this month's revenue" },
  { id: "email", label: "Draft a payment reminder" },
]

/** A four-second timer stands in for a reply. The suggestions are off until it ends. */
export default function PromptSuggestionsComposer() {
  const [value, setValue] = React.useState("")
  const [isPending, setIsPending] = React.useState(false)

  React.useEffect(() => {
    if (!isPending) return
    const timer = window.setTimeout(() => setIsPending(false), REPLY_MILLISECONDS)
    return () => window.clearTimeout(timer)
  }, [isPending])

  return (
    <div className="flex w-full max-w-md min-w-0 flex-col gap-[var(--hui-space-4)]">
      <PromptSuggestions
        layout="scroll"
        suggestions={sampleSuggestions}
        disabled={isPending}
        onSelect={(suggestion) => setValue(suggestion.prompt)}
      />
      <PromptBar
        placeholder="Ask about invoices…"
        value={value}
        onValueChange={setValue}
        onStop={isPending ? () => setIsPending(false) : undefined}
        onSubmit={() => {
          setValue("")
          setIsPending(true)
        }}
      />
    </div>
  )
}
