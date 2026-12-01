"use client"

import { DiffTable } from "@/registry/honest-ai/ai/diff-table"

/** This preview applies nothing. */
export default function DiffTableEditsExample() {
  return (
    <div className="w-full max-w-xl min-w-0">
      <DiffTable
        title="Proposed changes to the price list"
        columns={[
          { id: "plan", header: "Plan" },
          { id: "seats", header: "Seats" },
          { id: "price", header: "Price" },
        ]}
        rows={[
          { id: "starter", change: "unchanged", name: "Starter", cells: { plan: "Starter", seats: "3", price: "$0" } },
          { id: "team-old", change: "removed", name: "Team at $18", cells: { plan: "Team", seats: "10", price: "$18" } },
          { id: "team-new", change: "added", name: "Team at $20", cells: { plan: "Team", seats: "15", price: "$20" } },
          { id: "scale", change: "added", name: "Scale", cells: { plan: "Scale", seats: "50", price: "$75" } },
        ]}
        labels={{ apply: (count) => (count === 1 ? "Update 1 row" : `Update ${count} rows`) }}
        onApply={() => {}}
      />
    </div>
  )
}
