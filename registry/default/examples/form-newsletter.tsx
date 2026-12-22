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
    <Form onSubmit={onSubmit} className="@container/signup grid w-full max-w-sm gap-2">
      <div className="flex flex-col gap-2 @[18rem]/signup:flex-row">
        <Input
          name="email"
          type="email"
          autoComplete="email"
          aria-label="Email address"
          placeholder="ada@example.com"
          required
        />
        <Button type="submit" className="@max-[18rem]/signup:w-full">Subscribe</Button>
      </div>
      <p className="text-xs text-muted-foreground [overflow-wrap:anywhere]" role="status">
        {status}
      </p>
    </Form>
  )
}
