"use client"

import * as React from "react"
import { Pencil as PencilIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import { Field, FieldError, FieldLabel } from "@/registry/default/ui/field"
import { Form } from "@/registry/default/ui/form"
import { Input } from "@/registry/default/ui/input"
import {
  Popover,
  PopoverClose,
  PopoverPopup,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/default/ui/popover"

export default function PopoverEditName() {
  const [open, setOpen] = React.useState(false)
  const [name, setName] = React.useState("Northstar")

  return (
    <div className="flex min-w-0 max-w-full items-center gap-3 text-sm font-semibold text-foreground">
      <span className="min-w-0 truncate" title={name}>{name}</span>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          aria-label="Rename workspace"
          render={<Button variant="outline" size="icon-sm" />}
        >
          <PencilIcon />
        </PopoverTrigger>
        <PopoverPopup align="start" className="w-72">
          <PopoverTitle className="mb-4">Rename workspace</PopoverTitle>
          <Form
            className="grid gap-4"
            onInvalid={(event) => event.preventDefault()}
            onSubmit={(event) => {
              event.preventDefault()
              const next = new FormData(event.currentTarget).get("workspaceName")
              setName(String(next).trim())
              setOpen(false)
            }}
          >
            <Field name="workspaceName">
              <FieldLabel required>Name</FieldLabel>
              <Input key={name} required pattern={".*\\S.*"} defaultValue={name} />
              <FieldError>Enter a name.</FieldError>
            </Field>
            <div className="flex flex-wrap justify-end gap-2">
              <PopoverClose render={<Button variant="ghost" />}>Cancel</PopoverClose>
              <Button type="submit">Save</Button>
            </div>
          </Form>
        </PopoverPopup>
      </Popover>
    </div>
  )
}
