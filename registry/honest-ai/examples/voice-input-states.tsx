"use client"

import * as React from "react"

import { VoiceInput, type VoiceInputState } from "@/registry/honest-ai/ai/voice-input"

const states: { label: string; state: VoiceInputState; message?: string; disabled?: boolean }[] = [
  { label: "Waiting for access", state: "requesting" },
  { label: "Listening", state: "recording" },
  { label: "Transcribing", state: "transcribing" },
  { label: "Done", state: "done" },
  { label: "Failed", state: "error", message: "Microphone access was refused" },
  { label: "Disabled", state: "idle", message: "Voice is off in this workspace", disabled: true },
]

const noop = () => {}

/** No microphone is used. Each control shows one state, and the level is made up. */
export default function VoiceInputStates() {
  const [level, setLevel] = React.useState(0.3)
  React.useEffect(() => {
    const started = performance.now()
    const timer = window.setInterval(() => {
      const t = (performance.now() - started) / 1000
      setLevel(0.1 + Math.max(0, Math.sin(t * 8) * Math.sin(t * 1.7)) * 0.8)
    }, 80)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <div className="grid w-full max-w-2xl min-w-0 gap-x-[var(--hui-space-5)] gap-y-[var(--hui-space-8)] sm:grid-cols-2">
      {states.map(({ label, state, message, disabled }) => (
        <VoiceInput
          key={label}
          state={state}
          message={message}
          disabled={disabled}
          level={level}
          elapsed={7000}
          labels={{ group: `Voice input, ${label.toLowerCase()}` }}
          onStart={noop}
          onStop={noop}
          onCancel={noop}
        />
      ))}
    </div>
  )
}
