"use client"

import * as React from "react"

import { LiveWaveform, type LiveWaveformProps } from "@/registry/honest-ai/ai/live-waveform"

const styles: { label: string; props: Partial<LiveWaveformProps> }[] = [
  { label: "Thin bars", props: { barWidth: 1, barGap: 2 } },
  { label: "Wide bars", props: { barWidth: 6, barGap: 3 } },
  { label: "Line", props: { variant: "line" } },
  { label: "Red, for recording", props: { className: "text-[var(--hui-color-foreground-danger-primary)]" } },
]

const recent = Array.from({ length: 100 }, (_, i) =>
  Math.max(0.07, Math.sin(i * 0.4) * 0.4 + Math.cos(i * 0.16) * 0.24 + Math.sin(i * 2) * 0.16 + 0.27)
)

export default function LiveWaveformStyles() {
  const level = React.useCallback(() => {
    const seconds = performance.now() / 1000
    return 0.18 + (0.5 + 0.5 * Math.sin(seconds * 8)) * (0.5 + Math.sin(seconds * 1.3) * 0.29)
  }, [])

  return (
    <div className="grid w-full max-w-2xl min-w-0 gap-[var(--hui-space-6)] sm:grid-cols-2">
      {styles.map(({ label, props }) => (
        <div key={label} className="flex min-w-0 flex-col gap-[var(--hui-space-3)]">
          <LiveWaveform initialLevels={recent} level={level} {...props} />
          <span className="text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]">
            {label}
          </span>
        </div>
      ))}
    </div>
  )
}
