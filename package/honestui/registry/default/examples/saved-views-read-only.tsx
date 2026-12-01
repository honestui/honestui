"use client"

import * as React from "react"

import {
  SavedViews,
  type SavedView,
  type SavedViewState,
} from "@/registry/default/product/saved-views/saved-views"

const views: SavedView[] = [
  { id: "open", name: "Open invoices", shared: true, state: {} },
  {
    id: "overdue",
    name: "Overdue invoices",
    shared: true,
    state: { filters: [{ key: "status", value: ["overdue"] }] },
  },
]

const label =
  "m-0 text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]"

export default function SavedViewsReadOnly() {
  const [activeViewId, setActiveViewId] = React.useState("open")
  const [state, setState] = React.useState<SavedViewState>({ search: "northwind" })

  return (
    <div className="flex w-full max-w-2xl min-w-0 flex-col gap-[var(--hui-space-5)]">
      <div className="flex flex-col gap-[var(--hui-space-2)]">
        <p className={label}>Can pick and discard, but not save</p>
        <SavedViews
          views={views}
          activeViewId={activeViewId}
          currentState={state}
          onActiveViewChange={(id, view) => {
            setActiveViewId(id)
            setState(view.state)
          }}
        />
      </div>
      <div className="flex flex-col gap-[var(--hui-space-2)]">
        <p className={label}>Disabled while the table loads</p>
        <SavedViews
          views={views}
          activeViewId="open"
          currentState={{}}
          onActiveViewChange={() => {}}
          disabled
        />
      </div>
    </div>
  )
}
