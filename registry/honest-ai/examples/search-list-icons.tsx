"use client"

import * as React from "react"
import {
  FileText as FileTextIcon,
  Globe as GlobeIcon,
  Mail as MailIcon,
  Terminal as TerminalIcon,
} from "honestui/icons"

import { SearchList, type SearchListItem } from "@/registry/honest-ai/ai/search-list"

// Sample sources of different kinds.
const sampleSources: SearchListItem[] = [
  { id: "ledger", label: "Invoice ledger", description: "File", icon: <FileTextIcon /> },
  { id: "terms", label: "Supplier terms", description: "Website", icon: <GlobeIcon /> },
  { id: "inbox", label: "Billing inbox", description: "Email", icon: <MailIcon /> },
  { id: "logs", label: "Export logs", description: "Terminal", icon: <TerminalIcon /> },
]

export default function SearchListIconsExample() {
  const [added, setAdded] = React.useState("")

  return (
    <div className="flex w-full max-w-[32rem] min-w-0 flex-col gap-[var(--hui-space-4)]">
      <SearchList
        label="Search sources"
        placeholder="Search sources…"
        items={sampleSources}
        onSelect={(item) => setAdded(item.label)}
      />
      <p
        role="status"
        className="m-0 min-h-[18px] px-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-tertiary)] [font-size:var(--hui-font-size-small)]"
      >
        {added ? `Added “${added}”` : ""}
      </p>
    </div>
  )
}
