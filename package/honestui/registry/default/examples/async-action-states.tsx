"use client"

import {
  ActionStatus,
  type AsyncActionHandle,
  type AsyncActionState,
} from "@/registry/default/product/async-action/async-action"
import { getAsyncActionCapabilities } from "@/registry/default/product/async-action/async-action-utils"

const input = "Docs refresh"
const error = new Error("The server could not be reached.")

// Each phase as the hook would report it for an action that can be cancelled and undone.
const states: AsyncActionState<unknown, unknown>[] = [
  { phase: "pending", input },
  { phase: "success", input, result: null },
  { phase: "error", input, error },
  { phase: "cancelled", input },
  { phase: "undoing", input, result: null },
  { phase: "undone", input, result: null },
  { phase: "undoError", input, result: null, error },
]

const noop = () => {}

function still(state: AsyncActionState<unknown, unknown>): AsyncActionHandle {
  return {
    state,
    ...getAsyncActionCapabilities(state, { undo: true, cancel: true }),
    retry: noop,
    cancel: noop,
    undo: noop,
    reset: noop,
  }
}

/** A still picture of every phase. The buttons here are not connected to anything. */
export default function AsyncActionStates() {
  return (
    <div className="flex w-full max-w-lg min-w-0 flex-col gap-[var(--hui-space-3)]">
      {states.map((state) => (
        <ActionStatus
          key={state.phase}
          action={still(state)}
          labels={{
            pending: "Archiving Docs refresh…",
            success: "Docs refresh archived.",
            error: "The request failed, so Docs refresh is back in the list.",
            cancelled: "Archiving cancelled.",
            undoing: "Restoring Docs refresh…",
            undone: "Docs refresh restored.",
            undoError: "Docs refresh could not be restored. It is still archived.",
          }}
        />
      ))}
    </div>
  )
}
