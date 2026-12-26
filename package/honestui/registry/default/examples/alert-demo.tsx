"use client"

import * as React from "react"
import { Mail } from "honestui/icons"

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/registry/default/ui/alert"
import { Button } from "@/registry/default/ui/button"
import { Field, FieldControl, FieldLabel } from "@/registry/default/ui/field"
import { Form } from "@/registry/default/ui/form"

export default function AlertDemo() {
  const [email, setEmail] = React.useState("alex@example.com")
  const [sentTo, setSentTo] = React.useState<string | null>(null)

  return (
    <Form
      className="grid w-full max-w-sm gap-4 rounded-[var(--hui-radius-card)] border border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-panel)] p-4 shadow-[var(--hui-shadow-soft)] sm:p-5"
      onSubmit={(event) => {
        event.preventDefault()
        setSentTo(email)
      }}
    >
      <div className="space-y-1">
        <h3 className="text-base font-semibold tracking-tight text-foreground">Invite a teammate</h3>
        <p className="text-sm text-muted-foreground">
          They will join the Design workspace as a member.
        </p>
      </div>
      <Field>
        <FieldLabel>Work email</FieldLabel>
        <FieldControl
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setSentTo(null)
          }}
          required
        />
      </Field>
      <Alert variant={sentTo ? "success" : "info"}>
        <Mail aria-hidden="true" />
        <AlertTitle>{sentTo ? "Invite sent" : "Before you invite"}</AlertTitle>
        <AlertDescription>
          {sentTo
            ? `${sentTo} can now join from the email invitation.`
            : "Invitations expire after seven days. You can revoke one at any time."}
        </AlertDescription>
      </Alert>
      <Button variant="accent" type="submit">{sentTo ? "Resend invite" : "Send invite"}</Button>
    </Form>
  )
}
