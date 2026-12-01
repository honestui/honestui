"use client"

import * as React from "react"
import { Table as TableIcon } from "honestui/icons"

import { ArtifactCard } from "@/registry/honest-ai/ai/artifact-panel"

/** No panel is connected here. Pressing a finished card switches its state. */
export default function ArtifactPanelCardsExample() {
  const [openId, setOpenId] = React.useState<string | null>("note")
  const toggle = (id: string) => setOpenId((current) => (current === id ? null : id))

  return (
    <div className="flex w-full max-w-sm min-w-0 flex-col gap-[var(--hui-space-3)]">
      <ArtifactCard
        title="Release note"
        description="Document"
        isOpen={openId === "note"}
        onClick={() => toggle("note")}
      />
      <ArtifactCard
        title="Refunds by region"
        description="Table, 6 rows"
        icon={<TableIcon />}
        isOpen={openId === "table"}
        onClick={() => toggle("table")}
      />
      <ArtifactCard title="Migration plan" status="streaming" />
      <ArtifactCard title="Customer email" status="error" />
    </div>
  )
}
