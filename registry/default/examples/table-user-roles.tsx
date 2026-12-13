"use client"

import * as React from "react"
import { Ellipsis as EllipsisIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuTrigger,
} from "@/registry/default/ui/menu"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/registry/default/ui/table"

const roles = ["Admin", "Editor", "Viewer"]

export default function TableUserRoles() {
  const [members, setMembers] = React.useState([
    { name: "Nora Patel", email: "nora@acme.com", role: "Admin" },
    { name: "Leo Martin", email: "leo@acme.com", role: "Editor" },
    { name: "Mia Chen", email: "mia@acme.com", role: "Viewer" },
  ])

  return (
    <div className="@container/members w-full max-w-xl overflow-hidden rounded-xl border bg-background shadow-[var(--hui-shadow-feather)]">
      <Table aria-label="Workspace members">
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Name</TableHead>
            <TableHead className="hidden @md/members:table-cell" scope="col">Email</TableHead>
            <TableHead scope="col">Role</TableHead>
            <TableHead scope="col">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((member) => (
            <TableRow key={member.name}>
              <TableCell>
                <div className="flex items-center gap-2 font-medium">
                  <span
                    aria-hidden="true"
                    className="hidden size-7 shrink-0 place-items-center @xs/members:grid rounded-full bg-[var(--hui-accent-3)] text-xs font-semibold text-[var(--hui-accent-11)]"
                  >
                    {member.name.split(" ").map((part) => part[0]).join("")}
                  </span>
                  <div className="min-w-0">
                    {member.name}
                    <span className="block text-xs font-normal text-muted-foreground @md/members:hidden">
                      {member.email}
                    </span>
                  </div>
                </div>
              </TableCell>
              <TableCell className="hidden whitespace-nowrap @md/members:table-cell">{member.email}</TableCell>
              <TableCell>
                <span data-member-role="" className="inline-flex whitespace-nowrap rounded-md border bg-[var(--hui-color-background-base-secondary)] px-2 py-0.5 text-xs font-medium text-foreground">
                  {member.role}
                </span>
              </TableCell>
              <TableCell className="w-10 py-1 ps-0 text-end">
                <Menu>
                  <MenuTrigger
                    render={<Button variant="ghost" size="icon-sm" />}
                    aria-label={`Change role for ${member.name}`}
                  >
                    <EllipsisIcon aria-hidden="true" />
                  </MenuTrigger>
                  <MenuPopup align="end">
                    {roles.map((role) => (
                      <MenuItem
                        key={role}
                        disabled={role === member.role}
                        onClick={() =>
                          setMembers((current) =>
                            current.map((item) =>
                              item.name === member.name
                                ? { ...item, role }
                                : item
                            )
                          )
                        }
                      >
                        Make {role.toLowerCase()}
                      </MenuItem>
                    ))}
                  </MenuPopup>
                </Menu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
