"use client"

import { SelectionActions, type SelectionActionsStatus } from "@/registry/honest-ai/ai/selection-actions"

const states: { status: SelectionActionsStatus; label: string }[] = [
  { status: "idle", label: "Ready" },
  { status: "working", label: "Working" },
  { status: "result", label: "Result" },
  { status: "error", label: "Error" },
]

const noop = () => {}

/** Nothing is edited here. Each bar shows one state. */
export default function SelectionActionsStates() {
  return (
    <div className="flex w-full max-w-xl min-w-0 flex-col gap-[var(--hui-space-5)]">
      {states.map(({ status, label }) => (
        <div
          key={status}
          className="grid min-w-0 items-center gap-[var(--hui-space-3)] sm:grid-cols-[6rem_minmax(0,1fr)]"
        >
          <span className="text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]">
            {label}
          </span>
          <div className="min-w-0">
            <SelectionActions
              status={status}
              labels={{ toolbar: `Edit selection, ${label.toLowerCase()}` }}
              actions={[
                { id: "improve", label: "Improve" },
                { id: "shorten", label: "Shorten" },
                { id: "friendlier", label: "Friendlier" },
              ]}
              onAction={noop}
              onKeep={noop}
              onDiscard={noop}
              onRetry={noop}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
