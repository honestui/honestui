"use client"

import * as React from "react"

import { Label } from "@/registry/default/ui/label"
import { Textarea } from "@/registry/default/ui/textarea"

const limit = 160

export default function TextareaCounter() {
  const id = React.useId()
  const [bio, setBio] = React.useState(
    "Product designer in Toronto. I write about forms, tables, and the small details between them."
  )

  return (
    <div className="grid w-full max-w-80 gap-2">
      <Label htmlFor={id}>Bio</Label>
      <Textarea
        id={id}
        rows={4}
        maxLength={limit}
        value={bio}
        onChange={(event) => setBio(event.target.value)}
        aria-describedby={`${id}-count`}
      />
      <p
        id={`${id}-count`}
        className="text-end text-sm text-muted-foreground tabular-nums"
      >
        {limit - bio.length} characters left
      </p>
    </div>
  )
}
