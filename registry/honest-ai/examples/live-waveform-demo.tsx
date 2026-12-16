"use client"

import * as React from "react"
import { Activity, AudioLines } from "honestui/icons"
import { Button } from "@/registry/default/ui/button"
import { LiveWaveform, type LiveWaveformState, type LiveWaveformVariant } from "@/registry/honest-ai/ai/live-waveform"

const states: { value: LiveWaveformState; label: string }[] = [
  { value: "idle", label: "Idle" },
  { value: "active", label: "Listening" },
  { value: "processing", label: "Processing" },
]

function sampleVoice(seconds: number) {
  const syllable = 0.56 + 0.25 * Math.sin(seconds * 13) + 0.17 * Math.sin(seconds * 27)
  const phrase = Math.max(0.07, 0.6 + 0.42 * Math.sin(seconds * 4.2) + 0.2 * Math.cos(seconds * 8))
  return Math.min(1, syllable * phrase * (1 + 0.33 * Math.sin(seconds * 53)))
}

const recent = Array.from({ length: 120 }, (_, i) => sampleVoice((i - 120) * 0.045))

/** No microphone is open. The level is made up, so the preview never asks for permission. */
export default function LiveWaveformDemo() {
  const [state, setState] = React.useState<LiveWaveformState>("active")
  const [variant, setVariant] = React.useState<LiveWaveformVariant>("bars")
  const level = React.useCallback(() => sampleVoice(performance.now() / 1000), [])

  return (
    <div data-hui-ai="" className="@container w-full max-w-[32rem] rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] shadow-[var(--hui-shadow-feather)] p-[var(--hui-space-4)]">
      <div className="px-[var(--hui-space-2)] py-[var(--hui-space-6)]">
        <LiveWaveform state={state} variant={variant} initialLevels={recent} level={level} className="h-16" />
      </div>
      <div className="flex flex-wrap items-center justify-center gap-[var(--hui-space-3)] @min-[17rem]:justify-between">
        <div role="group" aria-label="Waveform state" className="flex gap-0.5 rounded-[var(--hui-radius-3)] bg-[var(--hui-neutral-3)] p-[3px]">
          {states.map((option) => (
            <Button
              key={option.value}
              size="sm"
              className="px-1.5 [font-size:12px] @sm:px-2.5 @sm:[font-size:13px]"
              variant={state === option.value ? "outline" : "ghost"}
              aria-pressed={state === option.value}
              onClick={() => setState(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
        <div role="group" aria-label="Waveform style" className="flex gap-[var(--hui-space-2)]">
          {(["bars", "line"] as const).map((value) => (
            <Button
              key={value}
              size="icon-sm"
              aria-label={value === "bars" ? "Bars" : "Line"}
              className="size-7 [&_svg]:size-4"
              variant={variant === value ? "secondary" : "ghost"}
              aria-pressed={variant === value}
              onClick={() => setVariant(value)}
            >
              {value === "bars" ? <AudioLines aria-hidden="true" /> : <Activity aria-hidden="true" />}
            </Button>
          ))}
        </div>
      </div>
    </div>
  )
}
