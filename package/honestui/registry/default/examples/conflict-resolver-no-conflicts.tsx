"use client"

import {
  ConflictResolver,
  type ConflictFieldNode,
} from "@/registry/default/product/conflict-resolver/conflict-resolver"

const base = { name: "Northwind Labs", phone: "+1 415 555 0134", plan: "Team" }

// You changed the plan. Dee Park changed the phone number.
const ours = { ...base, plan: "Business" }
const theirs = { ...base, phone: "+1 415 555 0199" }

const fields: ConflictFieldNode[] = [
  { key: "name", label: "Company" },
  { key: "phone", label: "Phone" },
  { key: "plan", label: "Plan" },
]

export default function ConflictResolverNoConflicts() {
  return (
    <ConflictResolver
      aria-label="Merge edits to Northwind Labs"
      base={base}
      ours={ours}
      theirs={theirs}
      fields={fields}
      labels={{ theirs: "Dee Park" }}
      className="max-w-2xl"
    />
  )
}
