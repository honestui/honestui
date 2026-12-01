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
      className="grid w-full max-w-sm gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        const email = new FormData(event.currentTarget).get("email")
        setStatus(`Invitation sent to ${email}.`)
      }}
    >
      <Label htmlFor={id}>Invite a teammate</Label>
      <div className="flex gap-2">
        <Input
          id={id}
          name="email"
          type="email"
          placeholder="ada@example.com"
          required
        />
        <Button type="submit">Invite</Button>
      </div>
      <p className="min-h-5 text-sm text-muted-foreground" role="status">
        {status}
      </p>
    </form>
  )
}
