"use client"

import * as React from "react"
import { Check as CheckIcon, Copy as CopyIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import { Group, GroupItem, GroupSeparator } from "@/registry/default/ui/group"
import { Input } from "@/registry/default/ui/input"

const link = "https://honestui.dev/invite/aurora"

export default function GroupWithInput() {
  const input = React.useRef<HTMLInputElement>(null)
  const [result, setResult] = React.useState<"idle" | "copied" | "manual">("idle")
  const copied = result === "copied"

  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      setResult("copied")
    } catch {
      input.current?.select()
      setResult("manual")
    }
  }

  return (
    <div className="@container/invite grid w-full max-w-sm gap-2">
      <Group aria-label="Invite link" className="w-full">
        <GroupItem
          className="min-w-0 flex-1"
          render={<Input ref={input} readOnly aria-label="Invite link" value={link} className="[&_input]:text-ellipsis" />}
        />
        <GroupSeparator />
        <GroupItem render={<Button variant="ghost" onClick={copy} />}>
          {copied ? <CheckIcon /> : <CopyIcon />}
          <span className="@max-[21rem]/invite:sr-only">{copied ? "Copied" : "Copy"}</span>
        </GroupItem>
      </Group>
      <p role="status" className="text-xs text-muted-foreground empty:hidden">
        {result === "manual" ? "Copy the selected link manually." : null}
        {copied && <span className="sr-only">Link copied.</span>}
      </p>
    </div>
  )
}
