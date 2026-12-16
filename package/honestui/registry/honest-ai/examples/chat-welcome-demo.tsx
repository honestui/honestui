"use client"

import * as React from "react"
import {
  ChartLine as ChartLineIcon,
  Mail as MailIcon,
  Search as SearchIcon,
  Layers as LayersIcon,
  Zap as ZapIcon,
} from "honestui/icons"

import { ChatWelcome } from "@/registry/honest-ai/ai/chat-welcome"
import type { PromptSuggestion } from "@/registry/honest-ai/ai/prompt-suggestions"
import { PromptBar } from "@/registry/honest-ai/ai/prompt-bar"

// Sample prompt starters.
const sampleSuggestions: PromptSuggestion[] = [
  { id: "late", label: "Find late invoices", icon: <SearchIcon className="text-[var(--hui-accent-11)]" /> },
  { id: "trend", label: "Chart this month's revenue", icon: <ChartLineIcon className="text-[var(--hui-success-11)]" /> },
  { id: "email", label: "Draft a payment reminder", icon: <MailIcon className="text-[var(--hui-attention-11)]" /> },
]

/** A full-page start: greeting, composer, and starters. Nothing is sent here. */
export default function ChatWelcomeDemo() {
  const form = React.useRef<HTMLFormElement>(null)
  const [value, setValue] = React.useState("")

  return (
    <div className="w-full max-w-xl min-w-0 py-[var(--hui-space-6)]">
      <ChatWelcome
        icon={
          <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round">
            <path d="M4 25 12 11" opacity=".54" />
            <path d="M10 31 24 6.5" />
            <path d="M19 33.5 32.5 10" />
            <path d="M30 30 36 19.5" opacity=".54" />
          </svg>
        }
        title="What should we look into?"
        description="Ask about invoices, revenue, or upcoming payouts."
        composer={
          <PromptBar
            ref={form}
            value={value}
            onValueChange={setValue}
            placeholder="Ask about your accounts…"
            allowAttachments
            models={[
              { id: "auto", label: "Auto", icon: <LayersIcon aria-hidden="true" /> },
              { id: "fast", label: "Fast", icon: <ZapIcon aria-hidden="true" /> },
            ]}
            onSubmit={() => setValue("")}
          />
        }
        suggestionsLayout="grid"
        suggestions={sampleSuggestions}
        onSelectSuggestion={(suggestion) => {
          setValue(suggestion.prompt)
          form.current?.querySelector("textarea")?.focus()
        }}
      />
    </div>
  )
}
