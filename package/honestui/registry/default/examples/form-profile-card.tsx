"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import { Checkbox } from "@/registry/default/ui/checkbox"
import { Field, FieldControl, FieldLabel } from "@/registry/default/ui/field"
import { Fieldset, FieldsetLegend } from "@/registry/default/ui/fieldset"
import { Form } from "@/registry/default/ui/form"

export default function FormProfileCard() {
  const [status, setStatus] = React.useState("")

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const emails = formData.getAll("emails")
    setStatus(
      `Saved ${formData.get("firstName")} ${formData.get("lastName")} with ${
        emails.length
      } email ${emails.length === 1 ? "type" : "types"}.`
    )
  }

  return (
    <Form onSubmit={onSubmit} className="grid w-full max-w-md gap-6">
      <Fieldset>
        <FieldsetLegend>Your name</FieldsetLegend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="firstName">
            <FieldLabel>First name</FieldLabel>
            <FieldControl
              autoComplete="given-name"
              defaultValue="Sam"
              required
            />
          </Field>
          <Field name="lastName">
            <FieldLabel>Last name</FieldLabel>
            <FieldControl
              autoComplete="family-name"
              defaultValue="Rivera"
              required
            />
          </Field>
        </div>
      </Fieldset>
      <Fieldset>
        <FieldsetLegend>Emails you get</FieldsetLegend>
        <Field>
          <FieldLabel>
            <Checkbox name="emails" value="mentions" defaultChecked />
            Mentions
          </FieldLabel>
        </Field>
        <Field>
          <FieldLabel>
            <Checkbox name="emails" value="digest" />
            Weekly digest
          </FieldLabel>
        </Field>
      </Fieldset>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit">Save profile</Button>
        <p className="text-sm text-muted-foreground" role="status">
          {status}
        </p>
      </div>
    </Form>
  )
}
