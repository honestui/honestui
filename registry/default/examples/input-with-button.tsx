"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import { Input } from "@/registry/default/ui/input"
import { Label } from "@/registry/default/ui/label"

export default function InputWithButton() {
  const id = React.useId()
  const [status, setStatus] = React.useState("")

  return (
    <form
      className="@container/invite grid w-full max-w-sm gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        const email = new FormData(event.currentTarget).get("email")
        setStatus(`Invitation sent to ${email}.`)
      }}
    >
      <Label htmlFor={id}>Invite a teammate</Label>
      <div className="flex flex-col gap-2 @[17rem]/invite:flex-row">
        <Input
          id={id}
          name="email"
          type="email"
          placeholder="ada@example.com"
          required
        />
        <Button type="submit" className="@max-[17rem]/invite:w-full">Invite</Button>
      </div>
      <p className="min-h-5 text-sm text-muted-foreground [overflow-wrap:anywhere]" role="status">
        {status}
      </p>
    </form>
  )
}
