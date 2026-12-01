"use client"

import * as React from "react"

import {
  DataGrid,
  type DataGridColumn,
} from "@/registry/default/product/data-grid/data-grid"

type Plan = { id: string; name: string; seats: number }

const initialPlans: Plan[] = [
  { id: "starter", name: "Starter", seats: 5 },
  { id: "team", name: "Team", seats: 25 },
  { id: "business", name: "Business", seats: 100 },
]

const columns: DataGridColumn<Plan, unknown>[] = [
  { accessorKey: "name", header: "Plan", size: 260 },
  {
    accessorKey: "seats",
    header: "Seats",
    type: "number",
    align: "right",
    editable: true,
    size: 260,
  },
]

export default function DataGridEditError() {
  const [plans, setPlans] = React.useState(initialPlans)

  return (
    <div className="w-full min-w-0">
      <DataGrid
        columns={columns}
        data={plans}
        caption="Plans"
        getRowId={(row) => row.id}
        keyboardNavigation
        onCellEdit={async ({ row, value }) => {
          const seats = Number(value)
          if (!Number.isInteger(seats) || seats < 1 || seats > 200) {
            throw new Error("Enter a whole number from 1 to 200.")
          }
          setPlans((current) =>
            current.map((plan) =>
              plan.id === row.original.id ? { ...plan, seats } : plan,
            ),
          )
        }}
      />
    </div>
  )
}
