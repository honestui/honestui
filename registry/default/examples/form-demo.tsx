"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import {
  Field,
  FieldControl,
  FieldError,
  FieldLabel,
} from "@/registry/default/ui/field"
import { Form } from "@/registry/default/ui/form"
import { Textarea } from "@/registry/default/ui/textarea"

export default function FormDemo() {
  const [status, setStatus] = React.useState("")

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    setStatus(`Thanks. We will reply to ${formData.get("email")}.`)
  }

  return (
    <Form onSubmit={onSubmit} className="grid w-full max-w-sm gap-4">
      <div>
        <h3 className="text-lg font-semibold tracking-tight">
          Contact support
        </h3>
        <p className="text-[13px] text-muted-foreground">
          We usually reply within one business day.
        </p>
      </div>
      <Field name="email" validationMode="onBlur">
        <FieldLabel>Email address</FieldLabel>
        <FieldControl
          type="email"
          autoComplete="email"
          placeholder="ada@example.com"
          required
        />
        <FieldError match="typeMismatch">
          Use the format name@example.com.
        </FieldError>
        <FieldError match="valueMissing">Enter your email address.</FieldError>
      </Field>
      <Field name="message">
        <FieldLabel>How can we help?</FieldLabel>
        <FieldControl
          render={
            <Textarea rows={3} placeholder="Tell us what happened…" required />
          }
        />
      </Field>
      <Button type="submit">Send message</Button>
      <p className="min-h-5 text-sm text-muted-foreground" role="status">
        {status}
      </p>
    </Form>
  )
}
