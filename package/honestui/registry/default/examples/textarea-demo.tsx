"use client"

import { useId, useState } from "react"

import { Label } from "@/registry/default/ui/label"
import { Textarea } from "@/registry/default/ui/textarea"

const limit = 240

export default function TextareaDemo() {
  const id = useId()
  const [text, setText] = useState(
    "A shared space for the studio to collect references and review new work.",
  )

  return (
    <div className="grid w-full max-w-sm gap-2">
      <Label htmlFor={id}>Project description</Label>
      <Textarea
        id={id}
        rows={4}
        maxLength={limit}
        value={text}
        onChange={(event) => setText(event.target.value)}
        aria-describedby={`${id}-hint ${id}-count`}
        placeholder="What is this project for, and who is it for?"
      />
      <div className="flex justify-between gap-3 text-xs text-[var(--hui-color-foreground-base-secondary)]">
        <span id={`${id}-hint`}>Visible to your team</span>
        <span data-description-length="" id={`${id}-count`} className="tabular-nums">
          {text.length} / {limit}
        </span>
      </div>
    </div>
  )
}
