"use client"

import { useState } from "react"
import { Check, Copy as CopyIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import {
  Tooltip,
  TooltipPopup,
  TooltipTrigger,
} from "@/registry/default/ui/tooltip"

export default function TooltipDemo() {
  const [result, setResult] = useState("")
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setResult("Copied")
    } catch {
      setResult("Copy the address from your browser")
    }
  }
  return (
    <div className="grid max-w-full gap-2">
      <div className="flex items-center gap-4 rounded-xl border p-1.5 ps-3">
        <span className="min-w-0 truncate text-sm font-medium">
          Tooltip documentation
        </span>
        <Tooltip>
          <TooltipTrigger
            render={<Button variant="secondary" size="icon" />}
            aria-label="Copy link"
            onClick={copyLink}
          >
            {result === "Copied" ? (
              <Check aria-hidden="true" />
            ) : (
              <CopyIcon aria-hidden="true" />
            )}
          </TooltipTrigger>
          <TooltipPopup>Copy link</TooltipPopup>
        </Tooltip>
      </div>
      <span role="status" className="text-center text-xs text-muted-foreground">
        {result}
      </span>
    </div>
  )
}
