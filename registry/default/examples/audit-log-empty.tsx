"use client"

import { AuditLog, type AuditLogEntry } from "@/registry/default/product/audit-log/audit-log"

const now = Date.UTC(2026, 10, 26, 15, 30)

const entries: AuditLogEntry[] = [
  {
    id: "m1",
    actor: { id: "u1", name: "Ana Ruiz" },
    action: "changed the plan of",
    target: { label: "Northwind Labs" },
    category: "Billing",
    timestamp: Date.UTC(2026, 10, 26, 14, 10),
    changes: [{ label: "Plan", before: "Team", after: "Business" }],
  },
  {
    id: "m2",
    actor: { id: "u2", name: "Dee Park" },
    action: "invited",
    target: { label: "hana@atlas-works.jp" },
    category: "Members",
    timestamp: Date.UTC(2026, 10, 26, 11, 45),
  },
]

/** A workspace with no events, and one whose chosen filters match nothing. */
export default function AuditLogEmpty() {
  return (
    <div className="flex w-full max-w-2xl min-w-0 flex-col gap-[var(--hui-space-5)]">
      <AuditLog entries={[]} now={now} labels={{ title: "New workspace" }} />
      <AuditLog
        entries={entries}
        now={now}
        timeZone="UTC"
        locale="en-US"
        filterable
        defaultFilter={{ actor: "u2", category: "Billing" }}
        labels={{ title: "Filtered workspace" }}
      />
    </div>
  )
}
