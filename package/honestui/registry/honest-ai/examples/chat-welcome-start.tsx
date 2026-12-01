"use client"

import * as React from "react"

import { ChatWelcome } from "@/registry/honest-ai/ai/chat-welcome"
import { PromptBar } from "@/registry/honest-ai/ai/prompt-bar"
import type { PromptSuggestion } from "@/registry/honest-ai/ai/prompt-suggestions"

// Sample prompt starters.
const sampleSuggestions: PromptSuggestion[] = [
  { id: "match", label: "Does this match the purchase order?" },
  { id: "draft", label: "Draft a reply to the supplier" },
  { id: "history", label: "Show past invoices from Northwind" },
]

/** A narrow side panel. A chosen starter is put in the composer. Nothing is sent here. */
export default function ChatWelcomeStart() {
  const [value, setValue] = React.useState("")

  return (
    <div className="w-full max-w-80 min-w-0 rounded-[var(--hui-radius-4)] border-[0.5px] border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-primary)] p-[var(--hui-space-5)]">
      <ChatWelcome
        align="start"
        title="Ask about this invoice"
        description="INV-2041 from Northwind, due July 14."
        suggestionsLayout="list"
        suggestions={sampleSuggestions}
        onSelectSuggestion={(suggestion) => setValue(suggestion.prompt)}
        composer={
          <PromptBar
            value={value}
            onValueChange={setValue}
            placeholder="Ask about INV-2041…"
            onSubmit={() => setValue("")}
          />
        }
      />
    </div>
  )
}
