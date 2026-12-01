"use client"

import * as React from "react"

import {
  PermissionMatrix,
  type PermissionGrants,
  type PermissionResource,
  type PermissionRole,
} from "@/registry/default/product/permission-matrix/permission-matrix"

const roles: PermissionRole[] = [
  { id: "member", name: "Member" },
  { id: "guest", name: "Guest" },
]

const resources: PermissionResource[] = [
  { id: "comments", name: "Comment on files" },
  { id: "downloads", name: "Download files" },
  { id: "sharing", name: "Share outside the company" },
]

const saved: PermissionGrants = { guest: { downloads: "deny", sharing: "deny" } }

/** Unset cells are allowed. There is no server behind this preview: the first save is rejected on purpose. */
export default function PermissionMatrixSaveError() {
  const [grants, setGrants] = React.useState(saved)
  const [message, setMessage] = React.useState("")
  const attempts = React.useRef(0)

  async function save() {
    setMessage("")
    attempts.current += 1
    const isFirst = attempts.current === 1
    await new Promise((resolve) => window.setTimeout(resolve, 900))
    if (isFirst) {
      setMessage("Not saved. The server could not be reached, so your changes are still here.")
      throw new Error("This preview rejects the first save.")
    }
    setMessage("Permissions saved.")
  }

  return (
    <div className="flex w-full max-w-2xl min-w-0 flex-col gap-[var(--hui-space-3)]">
      <PermissionMatrix
        label="File permissions"
        roles={roles}
        resources={resources}
        value={grants}
        onValueChange={setGrants}
        onSave={save}
        defaultPermission="allow"
        labels={{ byDefault: "not set, so allowed" }}
      />
      <p
        role="status"
        className="m-0 min-h-[var(--hui-space-6)] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]"
      >
        {message}
      </p>
    </div>
  )
}
