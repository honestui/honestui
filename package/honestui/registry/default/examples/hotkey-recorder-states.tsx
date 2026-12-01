"use client"

import * as React from "react"

import {
  HotkeyRecorder,
  HotkeyRecorderControl,
  HotkeyRecorderLabel,
  HotkeyRecorderStatus,
} from "@/registry/default/product/hotkey-recorder/hotkey-recorder"

const bindings = [{ id: "search", label: "Open search", hotkey: "Mod+K" }]

export default function HotkeyRecorderStates() {
  const [single, setSingle] = React.useState<string | null>("J")

  return (
    <div className="grid w-full max-w-2xl min-w-0 grid-cols-1 gap-[var(--hui-space-6)] sm:grid-cols-2">
      <HotkeyRecorder>
        <HotkeyRecorderLabel>Not set</HotkeyRecorderLabel>
        <HotkeyRecorderControl />
        <HotkeyRecorderStatus />
      </HotkeyRecorder>
      <HotkeyRecorder defaultValue="Mod+Shift+P" disabled>
        <HotkeyRecorderLabel>Disabled</HotkeyRecorderLabel>
        <HotkeyRecorderControl />
        <HotkeyRecorderStatus />
      </HotkeyRecorder>
      <HotkeyRecorder value={single} onValueChange={setSingle} requireModifier={false}>
        <HotkeyRecorderLabel>Single keys allowed</HotkeyRecorderLabel>
        <HotkeyRecorderControl />
        <HotkeyRecorderStatus />
      </HotkeyRecorder>
      <HotkeyRecorder defaultValue="Mod+K" bindings={bindings}>
        <HotkeyRecorderLabel>Already used</HotkeyRecorderLabel>
        <HotkeyRecorderControl />
        <HotkeyRecorderStatus />
      </HotkeyRecorder>
    </div>
  )
}
