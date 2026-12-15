"use client"

import * as React from "react"
import {
  Ellipsis as EllipsisIcon,
  Trash as TrashIcon,
} from "honestui/icons"

import {
  DataTable,
  DataTableContent,
  DataTableFooter,
  DataTableSelectionSummary,
  type DataTableProps,
} from "@/registry/default/product/data-table/data-table"
import { Button } from "@/registry/default/ui/button"
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/registry/default/ui/menu"

type Member = {
  id: string
  name: string
  role: string
  team: string
}

const initialMembers: Member[] = [
  { id: "1", name: "Olivia Rhye", role: "Owner", team: "Platform" },
  { id: "2", name: "Phoenix Baker", role: "Admin", team: "Platform" },
  { id: "3", name: "Liam Carter", role: "Developer", team: "Mobile" },
  { id: "4", name: "Sofia Reyes", role: "Developer", team: "Web" },
  { id: "5", name: "Ethan Brooks", role: "Developer", team: "Web" },
  { id: "6", name: "Maya Patel", role: "Viewer", team: "Design" },
  { id: "7", name: "Noah Thompson", role: "Admin", team: "Design" },
  { id: "8", name: "Isla Campbell", role: "Developer", team: "Mobile" },
]

function people(count: number) {
  return count === 1 ? "1 person" : `${count} people`
}

/** Removing someone here changes local state only; confirm it in a real product. */
export default function DataTableSelection() {
  const [members, setMembers] = React.useState(initialMembers)
  const [selected, setSelected] = React.useState<Record<string, boolean>>({})
  const [status, setStatus] = React.useState("")

  const setRole = React.useCallback((ids: string[], role: string) => {
    setMembers((current) =>
      current.map((member) => (ids.includes(member.id) ? { ...member, role } : member)),
    )
    setStatus(`${people(ids.length)} set to ${role}.`)
  }, [])

  const remove = React.useCallback((ids: string[]) => {
    setMembers((current) => current.filter((member) => !ids.includes(member.id)))
    setSelected((current) =>
      Object.fromEntries(Object.entries(current).filter(([id]) => !ids.includes(id))),
    )
    setStatus(`${people(ids.length)} removed.`)
  }, [])

  const columns = React.useMemo<DataTableProps<Member>["columns"]>(
    () => [
      { accessorKey: "name", header: "Name" },
      { accessorKey: "role", header: "Role" },
      { accessorKey: "team", header: "Team" },
      {
        id: "actions",
        enableSorting: false,
        enableHiding: false,
        meta: { align: "right" },
        header: "Actions",
        cell: ({ row }) => (
          <Menu>
            <MenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`More actions for ${row.original.name}`}
                />
              }
            >
              <EllipsisIcon />
            </MenuTrigger>
            <MenuPopup sticky align="end">
              <MenuItem onClick={() => setRole([row.original.id], "Admin")}>Make admin</MenuItem>
              <MenuItem onClick={() => setRole([row.original.id], "Viewer")}>Make viewer</MenuItem>
              <MenuSeparator />
              <MenuItem variant="destructive" onClick={() => remove([row.original.id])}>
                <TrashIcon />
                Remove
              </MenuItem>
            </MenuPopup>
          </Menu>
        ),
      },
    ],
    [remove, setRole],
  )

  const selectedIds = Object.keys(selected).filter((id) => selected[id])

  return (
    <div className="flex w-full min-w-0 max-w-3xl flex-col gap-[var(--hui-space-3)]">
      <DataTable
        columns={columns}
        data={members}
        caption="Team members"
        getRowId={(row) => row.id}
        getRowLabel={(row) => `Select ${row.original.name}`}
        selectable
        rowSelection={selected}
        onRowSelectionChange={setSelected}
      >
        <DataTableContent />
        <DataTableFooter>
          <DataTableSelectionSummary
            actions={
              <Menu>
                <MenuTrigger render={<Button variant="outline" size="sm" />}>
                  Bulk actions
                </MenuTrigger>
                <MenuPopup sticky align="start">
                  <MenuItem onClick={() => setRole(selectedIds, "Admin")}>Make admin</MenuItem>
                  <MenuItem onClick={() => setRole(selectedIds, "Viewer")}>Make viewer</MenuItem>
                  <MenuSeparator />
                  <MenuItem variant="destructive" onClick={() => remove(selectedIds)}>
                    <TrashIcon />
                    Remove
                  </MenuItem>
                </MenuPopup>
              </Menu>
            }
          />
        </DataTableFooter>
      </DataTable>
      <p
        role="status"
        className="m-0 min-h-[var(--hui-line-height-small)] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]"
      >
        {status}
      </p>
    </div>
  )
}
