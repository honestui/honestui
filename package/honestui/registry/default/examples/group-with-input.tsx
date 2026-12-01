"use client"

import * as React from "react"
import { Check as CheckIcon, Copy as CopyIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import { Group, GroupItem, GroupSeparator } from "@/registry/default/ui/group"
import { Input } from "@/registry/default/ui/input"

const link = "https://honestui.dev/invite/aurora"

export default function GroupWithInput() {
  const [copied, setCopied] = React.useState(false)

  async function copy() {
    await navigator.clipboard.writeText(link)
    setCopied(true)
  }

  return (
    <Group aria-label="Invite link" className="w-full max-w-sm">
      <GroupItem
        className="flex-1"
        render={<Input readOnly aria-label="Invite link" value={link} />}
      />
      <GroupSeparator />
      <GroupItem render={<Button variant="ghost" onClick={copy} />}>
        {copied ? <CheckIcon /> : <CopyIcon />}
        {copied ? "Copied" : "Copy"}
      </GroupItem>
    </Group>
  )
}
