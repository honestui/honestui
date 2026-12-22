"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import { Label } from "@/registry/default/ui/label"
import { Radio, RadioGroup } from "@/registry/default/ui/radio-group"

export default function RadioGroupErrorDemo() {
  const labelId = React.useId()
  const errorId = React.useId()
  const firstChoice = React.useRef<HTMLSpanElement>(null)
  const [value, setValue] = React.useState("")
  const [triedToSubmit, setTriedToSubmit] = React.useState(false)

  const invalid = triedToSubmit && value === ""

  return (
    <form
      className="grid w-full max-w-60 gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        setTriedToSubmit(true)
        if (!value) firstChoice.current?.focus()
      }}
    >
      <fieldset className="grid min-w-0 gap-3">
        <legend id={labelId} className="mb-3 text-sm font-medium text-foreground">
          Shipping speed
        </legend>
        <RadioGroup
          aria-labelledby={labelId}
          aria-required="true"
          value={value}
          onValueChange={(next) => {
            setValue(next as string)
            setTriedToSubmit(false)
          }}
        >
          <Label>
            <Radio
              ref={firstChoice}
              value="standard"
              aria-invalid={invalid}
              aria-describedby={invalid ? errorId : undefined}
            />
            Standard (4–6 days)
          </Label>
          <Label>
            <Radio
              value="express"
              aria-invalid={invalid}
              aria-describedby={invalid ? errorId : undefined}
            />
            Express (1–2 days)
          </Label>
        </RadioGroup>
      </fieldset>
      <p id={errorId} role="alert" hidden={!invalid} className="m-0 text-sm text-destructive">
        Choose a shipping speed before continuing.
      </p>
      <Button type="submit" className="w-full">Continue</Button>
      <p role="status" className="m-0 text-sm text-muted-foreground empty:sr-only">
        {triedToSubmit && value ? (value === "express" ? "Express delivery selected." : "Standard delivery selected.") : ""}
      </p>
    </form>
  )
}
