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
    <div className="w-full max-w-xl">
      <Table aria-label="Workspace members">
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Name</TableHead>
            <TableHead scope="col">Email</TableHead>
            <TableHead scope="col">Role</TableHead>
            <TableHead scope="col">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {members.map((member) => (
            <TableRow key={member.name}>
              <TableCell>{member.name}</TableCell>
              <TableCell>{member.email}</TableCell>
              <TableCell>{member.role}</TableCell>
              <TableCell className="py-1 text-end">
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
