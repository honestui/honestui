"use client"

import * as React from "react"
import { CircleCheck as CircleCheckIcon } from "honestui/icons"

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/registry/default/ui/alert"
import { Button } from "@/registry/default/ui/button"
import { Field, FieldControl, FieldLabel } from "@/registry/default/ui/field"
import { Form } from "@/registry/default/ui/form"

export default function AlertSuccess() {
  const [saved, setSaved] = React.useState(true)

  return (
    <Form
      className="grid w-full max-w-sm gap-4 rounded-sm border-[0.5px] bg-card p-4 sm:p-5"
      onSubmit={(event) => {
        event.preventDefault()
        setSaved(true)
      }}
    >
      <div className="space-y-1">
        <h3 className="text-base font-medium text-foreground">Profile</h3>
        <p className="text-sm text-muted-foreground">
          This name appears to everyone in your workspace.
        </p>
      </div>
      <Field>
        <FieldLabel>Display name</FieldLabel>
        <FieldControl
          defaultValue="Alex Morgan"
          onChange={() => setSaved(false)}
        />
      </Field>
      {saved && (
        <Alert variant="success">
          <CircleCheckIcon aria-hidden="true" />
          <AlertTitle>Profile saved</AlertTitle>
          <AlertDescription>
            Your updated name is now visible across the workspace.
          </AlertDescription>
        </Alert>
      )}
      <Button
        type={saved ? "button" : "submit"}
        onClick={(event) => {
          if (!saved) return
          event.preventDefault()
          setSaved(false)
        }}
      >
        {saved ? "Edit profile" : "Save changes"}
      </Button>
    </Form>
  )
}
