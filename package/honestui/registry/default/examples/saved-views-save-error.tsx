"use client"

import * as React from "react"

import {
  SavedViews,
  type SavedView,
  type SavedViewState,
} from "@/registry/default/product/saved-views/saved-views"
import { Toggle } from "@/registry/default/ui/toggle"

const initialViews: SavedView[] = [
  { id: "all", name: "All tickets", locked: true, state: {} },
  { id: "urgent", name: "Urgent tickets", state: { filters: [{ key: "priority", value: ["urgent"] }] } },
]

function wait(milliseconds: number) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds))
}

/** There is no server behind this preview. The first save is rejected on purpose. */
export default function SavedViewsSaveError() {
  const [views, setViews] = React.useState(initialViews)
  const [activeViewId, setActiveViewId] = React.useState("urgent")
  const [state, setState] = React.useState<SavedViewState>({
    filters: [{ key: "priority", value: ["urgent"] }],
    sorting: [{ id: "updated", desc: true }],
  })
  const attempts = React.useRef(0)
  const isSorted = (state.sorting ?? []).length > 0

  return (
    <div className="flex w-full max-w-2xl min-w-0 flex-col items-start gap-[var(--hui-space-4)]">
      <SavedViews
        className="w-full"
        views={views}
        activeViewId={activeViewId}
        currentState={state}
        onActiveViewChange={(id, view) => {
          setActiveViewId(id)
          setState(view.state)
        }}
        onSave={async (id, next) => {
          attempts.current += 1
          const isFirst = attempts.current === 1
          await wait(900)
          if (isFirst) throw new Error("This preview rejects the first save.")
          setViews((current) =>
            current.map((view) => (view.id === id ? { ...view, state: next } : view))
          )
        }}
        onRename={async (id, name) => {
          await wait(900)
          setViews((current) =>
            current.map((view) => (view.id === id ? { ...view, name } : view))
          )
        }}
      />
      <Toggle
        size="sm"
        variant="outline"
        pressed={isSorted}
        onPressedChange={(pressed) =>
          setState({ ...state, sorting: pressed ? [{ id: "updated", desc: true }] : [] })
        }
      >
        Newest first
      </Toggle>
    </div>
  )
}
