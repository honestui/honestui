"use client"

import * as React from "react"

import { Textarea } from "@/registry/default/ui/textarea"
import { SelectionActions, type SelectionActionsStatus } from "@/registry/honest-ai/ai/selection-actions"

const original =
  "The export is really quite slow. It basically just reads every invoice twice. We should very likely read each one once."

const FILLER = /\b(really|quite|basically|just|very)\s+/gi

/** No model edits this text. Remove filler drops a fixed list of words, and Capitals changes the case. */
const edits: Record<string, (text: string) => string> = {
  filler: (text) => text.replace(FILLER, ""),
  capitals: (text) => text.toUpperCase(),
}

type Range = { start: number; end: number }

export default function SelectionActionsTextarea() {
  const [text, setText] = React.useState(original)
  const [before, setBefore] = React.useState(original)
  const [range, setRange] = React.useState<Range | null>(null)
  const [status, setStatus] = React.useState<SelectionActionsStatus>("idle")

  const run = (actionId: string) => {
    if (!range) return
    setBefore(text)
    setText(text.slice(0, range.start) + edits[actionId](text.slice(range.start, range.end)) + text.slice(range.end))
    setStatus("result")
  }

  const finish = () => {
    setRange(null)
    setStatus("idle")
  }

  return (
    <div className="flex w-full max-w-lg min-w-0 flex-col items-start gap-[var(--hui-space-4)]">
      <Textarea
        aria-label="Draft"
        rows={4}
        value={text}
        readOnly={status === "result"}
        onChange={(event) => setText(event.target.value)}
        onSelect={(event) => {
          if (status !== "idle") return
          const { selectionStart: start, selectionEnd: end } = event.currentTarget
          setRange(end > start ? { start, end } : null)
        }}
      />
      {range ? (
        <SelectionActions
          status={status}
          actions={[
            { id: "filler", label: "Remove filler" },
            { id: "capitals", label: "Capitals" },
          ]}
          onAction={run}
          onKeep={finish}
          onDiscard={() => {
            setText(before)
            finish()
          }}
        />
      ) : (
        <p className="m-0 flex min-h-[42px] items-center text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]">
          Select some of the text to edit it.
        </p>
      )}
    </div>
  )
}
