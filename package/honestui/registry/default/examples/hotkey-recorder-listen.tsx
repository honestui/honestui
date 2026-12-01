"use client"

import * as React from "react"

import {
  HotkeyKeys,
  HotkeyRecorder,
  HotkeyRecorderControl,
  HotkeyRecorderLabel,
  HotkeyRecorderStatus,
  hotkeyFromEvent,
  hotkeysEqual,
  stringifyHotkey,
  useHotkeyPlatform,
} from "@/registry/default/product/hotkey-recorder/hotkey-recorder"

/** Counts how often the recorded shortcut is pressed anywhere on this page. */
export default function HotkeyRecorderListen() {
  const platform = useHotkeyPlatform()
  const [hotkey, setHotkey] = React.useState<string | null>("Alt+Shift+N")
  const [count, setCount] = React.useState(0)

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat) return
      const pressed = hotkeyFromEvent(event, platform)
      if (pressed && hotkey && hotkeysEqual(stringifyHotkey(pressed), hotkey, platform)) {
        event.preventDefault()
        setCount((current) => current + 1)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [hotkey, platform])

  return (
    <div className="flex w-full max-w-sm min-w-0 flex-col gap-[var(--hui-space-4)]">
      <HotkeyRecorder
        value={hotkey}
        onValueChange={(next) => {
          setHotkey(next)
          setCount(0)
        }}
      >
        <HotkeyRecorderLabel>Add note</HotkeyRecorderLabel>
        <HotkeyRecorderControl />
        <HotkeyRecorderStatus />
      </HotkeyRecorder>
      <p
        role="status"
        className="m-0 flex flex-wrap items-center gap-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-secondary)] tabular-nums [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]"
      >
        {hotkey ? (
          <>
            Press <HotkeyKeys hotkey={hotkey} /> anywhere. Notes added: {count}
          </>
        ) : (
          "No shortcut is set."
        )}
      </p>
    </div>
  )
}
