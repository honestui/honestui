"use client"

import * as React from "react"

import { Field, FieldControl, FieldLabel } from "@/registry/default/ui/field"
import { Fieldset, FieldsetLegend } from "@/registry/default/ui/fieldset"
import { Switch } from "@/registry/default/ui/switch"

export default function FieldsetDisabled() {
  const [isCompany, setIsCompany] = React.useState(false)

  return (
    <div className="grid w-full max-w-sm gap-6">
      <Field>
        <FieldLabel>
          <Switch checked={isCompany} onCheckedChange={setIsCompany} />
          I am buying for a company
        </FieldLabel>
      </Field>
      <Fieldset disabled={!isCompany}>
        <FieldsetLegend>Company details</FieldsetLegend>
        <Field>
          <FieldLabel>Company</FieldLabel>
          <FieldControl defaultValue="Aurora Labs" />
        </Field>
        <Field>
          <FieldLabel>Tax ID</FieldLabel>
          <FieldControl placeholder="US-123456789" />
        </Field>
      </Fieldset>
    </div>
  )
}
