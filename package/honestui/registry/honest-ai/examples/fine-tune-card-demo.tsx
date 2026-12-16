"use client"

import * as React from "react"

import { FineTuneCard, type FineTuneValues } from "@/registry/honest-ai/ai/fine-tune-card"

const defaultValues: FineTuneValues = { temperature: 40, length: 300, tone: "neutral", format: "prose" }

/** Nothing is regenerated here. The values under the card are what `onValuesChange` receives. */
export default function FineTuneCardDemo() {
  const [values, setValues] = React.useState<FineTuneValues | null>(null)

  return (
    <div className="flex w-full max-w-md min-w-0 flex-col gap-[var(--hui-space-4)]">
      <FineTuneCard
        title="Reply style"
        defaultValues={defaultValues}
        onValuesChange={setValues}
        controls={[
          { type: "number", id: "temperature", label: "Variety", min: 0, max: 100, step: 5 },
          { type: "number", id: "length", label: "Max words", min: 50, max: 1000, step: 50 },
          {
            type: "segment",
            id: "format",
            label: "Format",
            options: [
              { value: "prose", label: "Prose" },
              { value: "list", label: "List" },
            ],
          },
          {
            type: "select",
            id: "tone",
            label: "Tone",
            options: [
              { value: "neutral", label: "Neutral" },
              { value: "formal", label: "Formal" },
              { value: "friendly", label: "Friendly" },
            ],
          },
        ]}
      />
      {/* Show the payload only after a change. */}
      <p
        aria-live="polite"
        className="m-0 min-w-0 px-1 break-words text-[var(--hui-color-foreground-base-secondary)] empty:hidden [font-size:13px] [letter-spacing:-0.006em] [line-height:18px]"
      >
        {values && (
          <>
            <span className="sr-only">Sent to onValuesChange: </span>
            <code className="font-mono [font-size:12px]">{JSON.stringify(values).replaceAll(",", ", ")}</code>
          </>
        )}
      </p>
    </div>
  )
}
