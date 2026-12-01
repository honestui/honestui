"use client"

import {
  PermissionMatrix,
  type PermissionGrants,
  type PermissionResource,
  type PermissionRole,
} from "@/registry/default/product/permission-matrix/permission-matrix"

const roles: PermissionRole[] = [
  { id: "admin", name: "Admin" },
  { id: "editor", name: "Editor", inheritsFrom: "viewer" },
  { id: "viewer", name: "Viewer" },
]

const resources: PermissionResource[] = [
  {
    id: "projects",
    name: "Projects",
    children: [{ id: "projects.delete", name: "Delete projects" }],
  },
  { id: "billing", name: "Billing" },
]

const grants: PermissionGrants = {
  admin: { projects: "allow", billing: "allow" },
  viewer: { projects: "allow", "projects.delete": "deny" },
}

export default function PermissionMatrixReadOnly() {
  return (
    <div className="flex w-full max-w-2xl min-w-0 flex-col gap-[var(--hui-space-3)]">
      <p className="m-0 text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]">
        Only workspace owners can change permissions.
      </p>
      <PermissionMatrix
        label="Workspace permissions"
        roles={roles}
        resources={resources}
        value={grants}
        disabled
      />
    </div>
  )
}
