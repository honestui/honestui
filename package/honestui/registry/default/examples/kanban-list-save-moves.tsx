"use client"

import * as React from "react"

import {
  KanbanList,
  type KanbanListItem,
  type KanbanListStage,
} from "@/registry/default/ui/kanban-list"

const stages: KanbanListStage[] = ["to-call", "called", "signed"]

const stageNames: Record<KanbanListStage, string> = {
  "to-call": "To call",
  called: "Called",
  trial: "Trial booked",
  signed: "Signed",
  dropped: "Dropped",
}

const leads: KanbanListItem[] = [
  { id: "priya", name: "Priya Shah", stage: "to-call", action: "+1 415 555 0117", note: "Asked for a team quote", age: "8m" },
  { id: "jonas", name: "Jonas Weber", stage: "to-call", action: "+49 30 5550 0142", note: "Came from the pricing page", age: "1h" },
  { id: "elena", name: "Elena Rossi", stage: "called", action: "+39 06 5550 0198", note: "Call back after Thursday", age: "1d" },
]

export default function KanbanListSaveMoves() {
  const [items, setItems] = React.useState(leads)

  return (
    <div className="flex w-full flex-col gap-3">
      <KanbanList
        ariaLabel="Lead follow-up"
        view="list"
        columns={stages}
        defaultItems={leads}
        onItemsChange={setItems}
      />
      <p className="m-0 px-11 text-sm text-muted-foreground">
        Saved order:{" "}
        {items.map((item) => `${item.name} (${stageNames[item.stage]})`).join(", ")}
      </p>
    </div>
  )
}
