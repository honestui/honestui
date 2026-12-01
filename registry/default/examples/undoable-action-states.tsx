"use client"

import {
  UndoBar,
  type UndoableAction,
  type UndoableEntry,
} from "@/registry/default/product/undoable-action/undoable-action"

const entries: UndoableEntry[] = [
  {
    id: "waiting",
    message: "Archived 3 conversations",
    phase: "waiting",
    duration: 6000,
    remaining: 4000,
    deadline: null,
  },
  {
    id: "committing",
    message: "Archived “Invoice #1042 is paid”",
    phase: "committing",
    duration: 6000,
    remaining: 0,
    deadline: null,
  },
  {
    id: "failed",
    message: "Archived “Offsite agenda”",
    phase: "failed",
    duration: 6000,
    remaining: 0,
    deadline: null,
    error: new Error("The server could not be reached."),
  },
]

const noop = () => {}

const still: UndoableAction = {
  entries,
  paused: true,
  lastEvent: null,
  run: () => "",
  undo: noop,
  retry: noop,
  dismiss: noop,
  setPaused: noop,
  flush: noop,
}

/** A still picture of the three states. The buttons here are not connected to anything. */
export default function UndoableActionStates() {
  return (
    <div className="w-full max-w-lg min-w-0">
      <UndoBar action={still} labels={{ region: "Every undo state" }} />
    </div>
  )
}
