"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/registry/default/ui/field"
import { Form } from "@/registry/default/ui/form"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/registry/default/ui/native-select"

export default function NativeSelectField() {
  const [missing, setMissing] = React.useState(false)
  const [status, setStatus] = React.useState("")

  return (
    <Form
      noValidate
      className="flex w-full max-w-64 flex-col gap-[var(--hui-space-4)]"
      onSubmit={(event) => {
        event.preventDefault()
        const country = new FormData(event.currentTarget).get("country")
        setMissing(!country)
        setStatus(country ? "Country saved." : "")
      }}
    >
      <Field name="country" invalid={missing}>
        <FieldLabel>Country</FieldLabel>
        <NativeSelect
          required
          defaultValue=""
          onChange={() => {
            setMissing(false)
            setStatus("")
          }}
        >
          <NativeSelectOption value="" disabled>
            Select a country
          </NativeSelectOption>
          <NativeSelectOption value="au">Australia</NativeSelectOption>
          <NativeSelectOption value="ca">Canada</NativeSelectOption>
          <NativeSelectOption value="de">Germany</NativeSelectOption>
          <NativeSelectOption value="jp">Japan</NativeSelectOption>
          <NativeSelectOption value="gb">United Kingdom</NativeSelectOption>
          <NativeSelectOption value="us">United States</NativeSelectOption>
        </NativeSelect>
        <FieldDescription>Used to calculate shipping and tax.</FieldDescription>
        <FieldError match={missing}>Choose the country you ship to.</FieldError>
      </Field>
      <Button type="submit" className="self-start">
        Continue
      </Button>
      <p role="status" className="m-0 text-xs text-muted-foreground">
        {status}
      </p>
    </Form>
  )
}
