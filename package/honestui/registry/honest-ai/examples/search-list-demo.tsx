"use client"

import * as React from "react"
import { Bug, ClipboardList, FileCheck, GitPullRequest, MessageSquare } from "honestui/icons"

import { SearchList, type SearchListItem } from "@/registry/honest-ai/ai/search-list"

// Sample saved prompts. A description is shown only where it tells one row
// from the others, here the prompts shared with a team.
const samplePrompts: SearchListItem[] = [
  { id: "summarize", icon: <MessageSquare />, label: "Summarize this thread" },
  { id: "review", icon: <GitPullRequest />, label: "Review the last change", description: "Shared" },
  { id: "plan", icon: <ClipboardList />, label: "Plan before editing" },
  { id: "tests", icon: <FileCheck />, label: "Write tests for this file", description: "Shared" },
  { id: "explain", icon: <Bug />, label: "Explain this error" },
]

export default function SearchListDemo() {
  const [selected, setSelected] = React.useState<SearchListItem | null>(null)

  return (
    <div className="flex w-full max-w-[32rem] min-w-0 flex-col gap-[var(--hui-space-4)]">
      <SearchList
        label="Search saved prompts"
        placeholder="Search saved prompts…"
        items={samplePrompts}
        onSelect={setSelected}
      />
      <p
        role="status"
        className="m-0 px-1 text-[var(--hui-color-foreground-base-secondary)] empty:hidden [font-size:13px] [letter-spacing:-0.006em] [line-height:18px]"
      >
        {selected ? `onSelect received “${selected.label}”` : null}
      </p>
    </div>
  )
}
