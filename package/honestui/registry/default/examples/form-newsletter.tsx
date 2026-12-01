"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import { Form } from "@/registry/default/ui/form"
import { Input } from "@/registry/default/ui/input"

export default function FormNewsletter() {
  const [status, setStatus] = React.useState("One short email each Friday.")

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    setStatus(`Subscribed ${formData.get("email")}.`)
  }

  return (
    <Form onSubmit={onSubmit} className="grid w-full max-w-sm gap-2">
      <div className="flex gap-2">
        <Input
          name="email"
          type="email"
          autoComplete="email"
          aria-label="Email address"
          placeholder="ada@example.com"
          required
        />
        <Button type="submit">Subscribe</Button>
      </div>
      <p className="text-xs text-muted-foreground" role="status">
        {status}
      </p>
    </Form>
  )
}
