"use client"

import * as React from "react"

import {
  ConflictResolver,
  type ConflictFieldNode,
} from "@/registry/default/product/conflict-resolver/conflict-resolver"
import { Button } from "@/registry/default/ui/button"
import { Field, FieldControl, FieldLabel } from "@/registry/default/ui/field"

type Customer = { email: string; seats: number }

const loaded: Customer = { email: "accounts@northwind.example", seats: 12 }
// What the server already holds by the time you press Save.
const latest: Customer = { email: "finance@northwind.example", seats: 20 }

const fields: ConflictFieldNode[] = [
  { key: "email", label: "Billing email" },
  { key: "seats", label: "Seats" },
]

/** There is no server behind this preview. The first save is always rejected as out of date. */
export default function ConflictResolverSave() {
  const [draft, setDraft] = React.useState<Customer>({
    email: "billing@northwind.example",
    seats: 12,
  })
  const [step, setStep] = React.useState<"editing" | "conflict" | "saving" | "saved">("editing")

  React.useEffect(() => {
    if (step !== "saving") return
    const timer = window.setTimeout(() => setStep("saved"), 1200)
    return () => window.clearTimeout(timer)
  }, [step])

  const note =
    "m-0 text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)]"

  return (
    <div className="flex w-full max-w-2xl min-w-0 flex-col items-start gap-[var(--hui-space-4)]">
      {step === "editing" || step === "saved" ? (
        <>
          <Field className="w-full max-w-sm">
            <FieldLabel>Billing email</FieldLabel>
            <FieldControl
              type="email"
              value={draft.email}
              onChange={(event) => setDraft({ ...draft, email: event.target.value })}
            />
          </Field>
          <Button size="sm" onClick={() => setStep(step === "saved" ? "editing" : "conflict")}>
            {step === "saved" ? "Edit again" : "Save"}
          </Button>
        </>
      ) : (
        <ConflictResolver
          aria-label="Resolve edits to Northwind Labs"
          base={loaded}
          ours={draft}
          theirs={latest}
          fields={fields}
          disabled={step === "saving"}
          labels={{ theirs: "Dee Park", apply: step === "saving" ? "Saving…" : "Apply merge" }}
          onApply={(merged) => {
            setDraft(merged as Customer)
            setStep("saving")
          }}
        />
      )}
      <p role="status" className={note}>
        {step === "conflict" && "Not saved. Dee Park changed this customer while you were editing."}
        {step === "saved" && `Saved: ${draft.email}, ${draft.seats} seats.`}
      </p>
    </div>
  )
}
