"use client"

import * as React from "react"

import {
  Autocomplete,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteList,
  AutocompletePopup,
} from "@/registry/default/ui/autocomplete"
import { Button } from "@/registry/default/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/registry/default/ui/field"
import { Form } from "@/registry/default/ui/form"

const cities = [
  { label: "Amsterdam, Netherlands", value: "ams" },
  { label: "Barcelona, Spain", value: "bcn" },
  { label: "Berlin, Germany", value: "ber" },
  { label: "Lisbon, Portugal", value: "lis" },
  { label: "Osaka, Japan", value: "osa" },
]

export default function AutocompleteForm() {
  const [city, setCity] = React.useState("")
  const [error, setError] = React.useState(false)
  const [status, setStatus] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)

  return (
    <Form
      noValidate
      className="grid w-full max-w-72 gap-4"
      onSubmit={(event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const missing = city.trim() === ""
        setError(missing)
        setStatus(missing ? "" : `Trip to ${city} saved.`)
        if (missing) inputRef.current?.focus()
      }}
    >
      <Field name="city" invalid={error}>
        <FieldLabel>Destination city</FieldLabel>
        <Autocomplete
          items={cities}
          required
          value={city}
          onValueChange={(value) => {
            setCity(value)
            setError(false)
            setStatus("")
          }}
        >
          <AutocompleteInput ref={inputRef} placeholder="Enter a city" />
          <AutocompletePopup>
            <AutocompleteList>
              {(city) => (
                <AutocompleteItem key={city.value} value={city}>
                  {city.label}
                </AutocompleteItem>
              )}
            </AutocompleteList>
          </AutocompletePopup>
        </Autocomplete>
        <FieldDescription>Pick a suggestion or type any city.</FieldDescription>
        <FieldError match={error}>Enter a destination city.</FieldError>
      </Field>
      <Button type="submit">Save trip</Button>
      <p className="min-h-5 text-sm text-muted-foreground" role="status">
        {status}
      </p>
    </Form>
  )
}
