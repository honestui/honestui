"use client"

import * as React from "react"

import { VoiceOrb, type VoiceOrbState } from "@/registry/honest-ai/ai/voice-orb"

const states: { value: VoiceOrbState; label: string }[] = [
  { value: "idle", label: "Idle" },
  { value: "listening", label: "Listening" },
  { value: "thinking", label: "Thinking" },
  { value: "speaking", label: "Speaking" },
]

/** No microphone is open. The level is made up. */
export default function VoiceOrbStates() {
  const level = React.useCallback(() => {
    const seconds = performance.now() / 1000
    return Math.max(0, Math.sin(seconds * 9)) * (0.5 + Math.sin(seconds * 1.2) * 0.35)
  }, [])

  return (
    <div className="grid w-full max-w-xl min-w-0 grid-cols-2 gap-[var(--hui-space-6)] sm:grid-cols-4">
      {states.map(({ value, label }) => (
        <div key={value} className="flex flex-col items-center gap-[var(--hui-space-3)]">
          <VoiceOrb state={value} inputLevel={level} outputLevel={level} announce={false} />
          <span className="text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]">
            {label}
          </span>
        </div>
      ))}
    </div>
  )
}
