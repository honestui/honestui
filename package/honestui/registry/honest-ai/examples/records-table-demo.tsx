"use client"

import * as React from "react"
import { Anchor, Hammer, Leaf, RotateCcw } from "honestui/icons"

import {
  RecordsTable,
  type GeneratedCell,
  type RecordsTableRow,
} from "@/registry/honest-ai/ai/records-table"
import { Button } from "@/registry/default/ui/button"

// Sample records and the summary each row resolves to.
const sampleRecords = [
  { id: "a", icon: <Leaf className="text-[var(--hui-success-11)]" />, name: "Northwind Dairy", region: "EMEA", summary: "Two open invoices, both on time." },
  { id: "b", icon: <Anchor className="text-[var(--hui-accent-11)]" />, name: "Harbor Paper Co.", region: "APAC", summary: "One invoice 14 days late." },
  { id: "c", icon: <Hammer className="text-[var(--hui-attention-11)]" />, name: "Ridge Tooling", region: "AMER", summary: "No open invoices." },
]

const CELL_MILLISECONDS = 1100

/**
 * No model fills these cells. A timer completes one cell at a time, and the
 * second one fails on its first pass to show the error state and Try again.
 * The first cell starts done so the opening view shows a finished summary;
 * running the sample again replays every cell from the start.
 */
export default function RecordsTableDemo() {
  const [completed, setCompleted] = React.useState(1)
  const [isRetried, setIsRetried] = React.useState(false)
  const isRunning = completed < sampleRecords.length

  React.useEffect(() => {
    if (!isRunning) return
    const timer = window.setTimeout(() => setCompleted((count) => count + 1), CELL_MILLISECONDS)
    return () => window.clearTimeout(timer)
  }, [completed, isRunning])

  const rows = sampleRecords.map((record, index): RecordsTableRow => {
    let cell: GeneratedCell = { status: "queued" }
    if (index < completed) {
      cell =
        record.id === "b" && !isRetried
          ? { status: "error", message: "Timed out" }
          : { status: "done", value: record.summary }
    } else if (index === completed) {
      cell = { status: "running" }
    }
    return {
      id: record.id,
      name: record.name,
      cells: {
        name: (
          <span className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="hidden size-7 shrink-0 place-items-center rounded-[var(--hui-radius-2)] border border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] @min-[28rem]/records:grid [&_svg]:size-4">
              {record.icon}
            </span>
            <span className="grid min-w-0 gap-0.5">
              {record.name}
              <span className="text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:18px] @min-[23rem]/records:hidden">
                <span className="sr-only">Region </span>{record.region}
              </span>
            </span>
          </span>
        ),
        region: <span className="text-[var(--hui-color-foreground-base-secondary)] [font-size:13px] [letter-spacing:-0.006em] [line-height:18px]">{record.region}</span>,
      },
      generated: { summary: cell },
    }
  })

  return (
    <div className="flex w-full max-w-xl min-w-0 flex-col items-start gap-[var(--hui-space-4)]">
      <RecordsTable
        label="Suppliers"
        className="@max-[23rem]/records:[&_[data-column=region]]:hidden"
        columns={[
          { id: "name", header: "Supplier" },
          { id: "region", header: "Region" },
          { id: "summary", header: "Payment summary", isGenerated: true },
        ]}
        rows={rows}
        onRetry={() => setIsRetried(true)}
      />
      <Button
        variant="ghost"
        size="sm"
        className="-ms-2 text-[var(--hui-color-foreground-base-secondary)]"
        disabled={isRunning}
        onClick={() => {
          setIsRetried(false)
          setCompleted(0)
        }}
      >
        <RotateCcw aria-hidden="true" strokeWidth={1.6} />
        Run the sample again
      </Button>
    </div>
  )
}
