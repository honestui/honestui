"use client"

import * as React from "react"

import {
  getGridUserColumns,
  gridUsers,
} from "@/registry/default/examples/data-grid-example-data"
import { DataGrid } from "@/registry/default/product/data-grid/data-grid"

const columns = getGridUserColumns().slice(0, 4)
const fileName = "users.csv"

/** There is no server behind this preview; the refresh is a timer. */
export default function DataGridRefreshExample() {
  const [refreshing, setRefreshing] = React.useState(false)
  const timer = React.useRef<number | undefined>(undefined)

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  return (
    <div className="w-full min-w-0">
      <DataGrid
        columns={columns}
        data={gridUsers.slice(0, 4)}
        caption="Recent users"
        getRowId={(row) => row.id}
        refreshing={refreshing}
        toolbar={{
          export: { fileName },
          refresh: {
            onRefresh: () => {
              setRefreshing(true)
              timer.current = window.setTimeout(() => setRefreshing(false), 1500)
            },
          },
        }}
      />
    </div>
  )
}
