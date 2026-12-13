"use client"

import { useId } from "react"
import { Mail } from "honestui/icons"

import { Label } from "@/registry/default/ui/label"
import { Switch } from "@/registry/default/ui/switch"

export default function SwitchDemo() {
  const hint = useId()
  return (
    <div className="w-full max-w-sm">
      <Label className="group flex w-full cursor-pointer items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--hui-neutral-3)] text-[var(--hui-neutral-11)] group-has-[[data-checked]]:bg-[var(--hui-accent-3)] group-has-[[data-checked]]:text-[var(--hui-accent-11)] motion-safe:transition-colors">
          <Mail aria-hidden="true" className="size-5" />
        </span>
        <span className="grid min-w-0 flex-1 gap-1 leading-5">
          Marketing emails
          <span
            id={hint}
            className="text-[13px] font-normal text-[var(--hui-color-foreground-base-secondary)]"
          >
            Product news and occasional offers
          </span>
        </span>
        <Switch
          defaultChecked
          aria-label="Marketing emails"
          aria-describedby={hint}
        />
      </Label>
    </div>
  )
}
