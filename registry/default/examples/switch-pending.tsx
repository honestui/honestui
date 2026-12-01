"use client"

import * as React from "react"

import { Label } from "@/registry/default/ui/label"
import { Spinner } from "@/registry/default/ui/spinner"
import { Switch } from "@/registry/default/ui/switch"

async function savePreference(enabled: boolean): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 800))
  if (!enabled) {
    throw new Error("Could not reach the server")
  }
}

export default function SwitchPendingDemo() {
  const [checked, setChecked] = React.useState(true)
  const [pending, setPending] = React.useState(false)
  const [failed, setFailed] = React.useState(false)

  const onCheckedChange = async (next: boolean) => {
    setChecked(next)
    setPending(true)
    setFailed(false)
    try {
      await savePreference(next)
    } catch {
      setChecked(!next)
      setFailed(true)
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="grid w-auto gap-1">
      <Label className="gap-2">
        <Switch
          checked={checked}
          readOnly={pending}
          onCheckedChange={onCheckedChange}
        />
        Marketing emails
        {pending && <Spinner decorative size="sm" />}
      </Label>
      <p className="text-sm text-muted-foreground" role="status">
        {pending
          ? "Saving…"
          : failed
            ? "Couldn't save. Try again."
            : checked
              ? "On"
              : "Off"}
      </p>
    </div>
  )
}
