"use client"

import { useState } from "react"
import { Check, File } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"

export default function ButtonDemo() {
  const [status, setStatus] = useState("Unpublished changes")

  return (
    <div className="grid w-full max-w-sm gap-4">
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--hui-accent-3)] text-[var(--hui-accent-11)]">
          <File className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-semibold tracking-tight">Release notes</p>
          <p role="status" className="text-[13px] text-muted-foreground">
            {status}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1 border-t pt-4 max-sm:[&_button]:px-2 sm:gap-2">
        <Button onClick={() => setStatus("Published")}>
          <Check aria-hidden="true" />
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
