"use client"

import * as React from "react"

import { Label } from "@/registry/default/ui/label"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/default/ui/number-field"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  type ResizablePanelHandle,
} from "@/registry/default/ui/resizable"

const versions = [
  {
    title: "Original",
    text: "You can cancel at any time. Refunds are handled case by case, so write to us first.",
  },
  {
    title: "Revised",
    text: "Cancel at any time from Billing. We refund the unused part of the month within five days.",
  },
] as const

function Version({ title, text }: (typeof versions)[number]) {
  return (
    <div className="h-full overflow-auto p-[var(--hui-space-4)] wrap-anywhere">
      <p className="m-0 text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-medium)]">
        {title}
      </p>
      <p className="mt-[var(--hui-space-3)] mb-0 text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-regular)]">
        {text}
      </p>
    </div>
  )
}

export default function ResizableWithHandle() {
  const original = React.useRef<ResizablePanelHandle>(null)
  const [width, setWidth] = React.useState(50)

  return (
    <div className="grid w-full max-w-md gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label htmlFor="original-width">Original width (%)</Label>
        <NumberField
          id="original-width"
          size="sm"
          min={25}
          max={75}
          value={width}
          onValueChange={(value) => {
            if (value !== null) original.current?.resize(value)
          }}
        >
          <NumberFieldGroup>
            <NumberFieldDecrement />
            <NumberFieldInput className="w-14" />
            <NumberFieldIncrement />
          </NumberFieldGroup>
        </NumberField>
      </div>
      <ResizablePanelGroup
        orientation="horizontal"
        className="h-56 rounded-[var(--hui-radius-3)] border-[0.5px] border-border bg-background shadow-[var(--hui-shadow-soft)]"
      >
        <ResizablePanel
          panelRef={original}
          defaultSize={50}
          minSize={25}
          onResize={(value) => setWidth(Math.round(value))}
        >
          <Version {...versions[0]} />
        </ResizablePanel>
        <ResizableHandle withHandle aria-label="Resize comparison" />
        <ResizablePanel defaultSize={50} minSize={25}>
          <Version {...versions[1]} />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
