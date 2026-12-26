"use client"

import { Button } from "@/registry/default/ui/button"
import { toastManager } from "@/registry/default/ui/toast"

export default function ToastDemo() {
  return (
    <div className="flex w-full max-w-sm flex-wrap items-center gap-3">
      <div
        aria-hidden="true"
        className="grid w-11 overflow-hidden rounded-[var(--hui-radius-control)] border border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-panel)] text-center font-semibold shadow-[var(--hui-shadow-feather)]"
      >
        <span className="bg-[var(--hui-accent-3)] py-0.5 text-[10px] tracking-wider text-[var(--hui-accent-11)]">
          JAN
        </span>
        <span className="text-lg">3</span>
      </div>
      <div className="grow text-sm font-semibold tracking-tight">
        Design review
        <p className="text-xs font-normal text-muted-foreground">
          6:00 – 6:30 PM
        </p>
      </div>
      <Button
        variant="outline"
        onClick={() => {
          toastManager.add({
            title: "Meeting scheduled",
            description: "Design review · January 3 at 6:00 PM",
          })
        }}
      >
        Schedule meeting
      </Button>
    </div>
  )
}
