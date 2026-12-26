"use client"

import { useState } from "react"
import { Check, FileText } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"

export default function ButtonDemo() {
  const [status, setStatus] = useState("Unpublished changes")

  return (
    <div className="@container/actions grid w-full max-w-[18.75rem] gap-4 text-[var(--hui-color-foreground-base-primary)]">
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-[var(--hui-radius-2)] bg-[var(--hui-accent-3)] text-[var(--hui-accent-11)] ring-1 ring-[var(--hui-accent-5)] ring-inset">
          <FileText className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-[15px] font-semibold tracking-tight">Release notes</p>
          <p role="status" className="text-[13px] text-[var(--hui-color-foreground-base-secondary)]">
            {status}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 @max-[18rem]/actions:gap-1.5 @max-[18rem]/actions:[&_button]:px-2.5 @max-[16rem]/actions:[&_button]:px-2">
        <Button variant="accent" onClick={() => setStatus("Published")}>
          <Check className="@max-[16rem]/actions:hidden" aria-hidden="true" />
          Publish
        </Button>
        <Button variant="outline" onClick={() => setStatus("Draft saved")}>
          Save draft
        </Button>
        <Button
          variant="ghost"
          onClick={() => setStatus("Unpublished changes")}
        >
          Cancel
        </Button>
      </div>
    </div>
  )
}
