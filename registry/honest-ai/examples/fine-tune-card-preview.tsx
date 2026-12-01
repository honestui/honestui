"use client"

import * as React from "react"

import { FineTuneCard, type FineTuneValues } from "@/registry/honest-ai/ai/fine-tune-card"

const defaultValues: FineTuneValues = { size: 28, align: "start", weight: "500" }

export default function FineTuneCardPreview() {
  const [values, setValues] = React.useState(defaultValues)

  return (
    <div className="grid w-full max-w-2xl min-w-0 items-center gap-[var(--hui-space-6)] sm:grid-cols-[minmax(0,1fr)_20rem]">
      <p
        className="m-0 min-w-0 text-balance break-words text-[var(--hui-color-foreground-base-primary)]"
        style={{
          fontSize: Number(values.size),
          lineHeight: 1.2,
          fontWeight: Number(values.weight),
          textAlign: values.align === "center" ? "center" : "start",
        }}
      >
        Every invoice, matched to the cent.
      </p>
      <FineTuneCard
        title="Headline"
        defaultValues={defaultValues}
        onValuesChange={setValues}
        controls={[
          { type: "number", id: "size", label: "Size", min: 16, max: 48, step: 2 },
          {
            type: "segment",
            id: "align",
            label: "Align",
            options: [
              { value: "start", label: "Start" },
              { value: "center", label: "Center" },
            ],
          },
          {
            type: "select",
            id: "weight",
            label: "Weight",
            options: [
              { value: "400", label: "Regular" },
              { value: "500", label: "Medium" },
              { value: "600", label: "Semibold" },
            ],
          },
        ]}
      />
    </div>
  )
}
