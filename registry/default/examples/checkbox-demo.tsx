"use client"

import { useId } from "react"
import { MessageSquare } from "honestui/icons"

import { Checkbox } from "@/registry/default/ui/checkbox"
import { Label } from "@/registry/default/ui/label"

export default function CheckboxDemo() {
  const hint = useId()
  return (
    <Label className="w-full max-w-sm cursor-pointer items-start gap-3 rounded-2xl border border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-panel)] p-4 motion-safe:transition-colors hover:bg-[var(--hui-color-background-base-secondary)] has-data-checked:border-[var(--hui-color-border-accent-emphasis)] has-data-checked:bg-[color-mix(in_oklab,var(--hui-accent-9)_6%,transparent)] has-data-checked:hover:bg-[color-mix(in_oklab,var(--hui-accent-9)_9%,transparent)]">
      <MessageSquare
        aria-hidden="true"
        className="size-5 shrink-0 text-[var(--hui-accent-11)]"
      />
      <span className="grid min-w-0 flex-1 gap-1 leading-5">
        Email me about new comments
        <span
          id={hint}
          className="text-[13px] font-normal text-[var(--hui-color-foreground-base-secondary)]"
        >
          Get replies to threads you follow, even when you’re away.
        </span>
      </span>
      <Checkbox
        className="mt-0.5"
        aria-label="Email me about new comments"
        aria-describedby={hint}
      />
    </Label>
  )
}
