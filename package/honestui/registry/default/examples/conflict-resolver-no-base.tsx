"use client"

import {
  ConflictResolver,
  type ConflictFieldNode,
} from "@/registry/default/product/conflict-resolver/conflict-resolver"

// Two copies of one customer, imported from different tools. Nobody knows which came first.
const crm = { phone: "+1 415 555 0134", plan: "Business", archived: false }
const billing = { phone: "+1 415 555 0199", plan: "Business", archived: true }

const fields: ConflictFieldNode[] = [
  { key: "phone", label: "Phone" },
  { key: "plan", label: "Plan" },
  { key: "archived", label: "Archived" },
]

export default function ConflictResolverNoBase() {
  return (
    <ConflictResolver
      aria-label="Merge two copies of Northwind Labs"
      ours={crm}
      theirs={billing}
      fields={fields}
      labels={{ ours: "CRM", theirs: "Billing", keepAllOurs: "Keep all CRM", takeAllTheirs: "Take all Billing" }}
      className="max-w-2xl"
    />
  )
}
