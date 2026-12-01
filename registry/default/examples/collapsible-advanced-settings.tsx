"use client"

import * as React from "react"
import { ChevronDown as ChevronDownIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/registry/default/ui/collapsible"
import {
  Field,
  FieldControl,
  FieldError,
  FieldLabel,
} from "@/registry/default/ui/field"

export default function CollapsibleAdvancedSettings() {
  const [open, setOpen] = React.useState(false)
  const [timeout, setTimeoutValue] = React.useState("900")
  const [error, setError] = React.useState(false)
  const [status, setStatus] = React.useState("")
  const timeoutRef = React.useRef<HTMLInputElement>(null)

  return (
    <form
      noValidate
      className="grid w-full max-w-sm gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        const seconds = Number(timeout)
        const invalid = !(seconds >= 1 && seconds <= 300)
        setError(invalid)
        setStatus(invalid ? "" : "Settings saved.")
        if (invalid) {
          // Show the field that has the error, then focus it.
          setOpen(true)
          requestAnimationFrame(() => timeoutRef.current?.focus())
        }
      }}
    >
      <Field>
        <FieldLabel>Project name</FieldLabel>
        <FieldControl defaultValue="Customer portal" />
      </Field>
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger className="flex items-center gap-2 text-sm font-medium data-panel-open:[&_svg]:rotate-180 motion-safe:[&_svg]:transition-transform">
          <ChevronDownIcon aria-hidden="true" className="size-4" />
          Advanced settings (1)
        </CollapsibleTrigger>
        <CollapsiblePanel keepMounted>
          <Field className="pt-4 pb-1" invalid={error}>
            <FieldLabel>Request timeout, in seconds</FieldLabel>
            <FieldControl
              ref={timeoutRef}
              inputMode="numeric"
              value={timeout}
              onChange={(event) => {
                setTimeoutValue(event.target.value)
                setError(false)
                setStatus("")
              }}
            />
            <FieldError match={error}>
              Enter a number from 1 to 300.
            </FieldError>
          </Field>
        </CollapsiblePanel>
      </Collapsible>
      <Button type="submit" className="w-fit">
        Save settings
      </Button>
      <p className="min-h-5 text-sm text-muted-foreground" role="status">
        {status}
      </p>
    </form>
  )
}
