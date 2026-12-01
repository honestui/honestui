"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import {
  Combobox,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup,
} from "@/registry/default/ui/combobox"
import { Field, FieldError, FieldLabel } from "@/registry/default/ui/field"
import { Form } from "@/registry/default/ui/form"

type Teammate = { value: string; label: string }

const teammates: Teammate[] = [
  { value: "amara-okafor", label: "Amara Okafor" },
  { value: "ben-castillo", label: "Ben Castillo" },
  { value: "chloe-martin", label: "Chloe Martin" },
  { value: "daniel-kim", label: "Daniel Kim" },
  { value: "elena-rossi", label: "Elena Rossi" },
  { value: "riya-patel", label: "Riya Patel" },
]

export default function ComboboxForm() {
  const [assignee, setAssignee] = React.useState<Teammate | null>(null)
  const [missing, setMissing] = React.useState(false)
  const [status, setStatus] = React.useState("")

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMissing(assignee === null)
    setStatus(assignee ? `Issue assigned to ${assignee.label}.` : "")
  }

  return (
    <Form noValidate onSubmit={onSubmit} className="grid w-full max-w-64 gap-4">
      <Field invalid={missing}>
        <FieldLabel>Assignee</FieldLabel>
        <Combobox
          items={teammates}
          value={assignee}
          onValueChange={(teammate) => {
            setAssignee(teammate)
            if (teammate) setMissing(false)
          }}
          required
        >
          <ComboboxInput placeholder="Search teammates…" />
          <ComboboxPopup>
            <ComboboxEmpty>No teammates match.</ComboboxEmpty>
            <ComboboxList>
              {(teammate) => (
                <ComboboxItem key={teammate.value} value={teammate}>
                  {teammate.label}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxPopup>
        </Combobox>
        <FieldError match={missing}>Choose an assignee.</FieldError>
      </Field>
      <Button type="submit">Assign issue</Button>
      <p className="min-h-5 text-sm text-muted-foreground" role="status">
        {status}
      </p>
    </Form>
  )
}
