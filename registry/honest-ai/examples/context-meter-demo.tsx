"use client"

import * as React from "react"
import { Plus, Files } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import { ContextMeter } from "@/registry/honest-ai/ai/context-meter"

// Sample figures.
const SAMPLE_LIMIT = 200_000
const SAMPLE_FILE_TOKENS = 40_000
const sampleBase = { system: 2_100, messages: 61_300, files: 20_800 }

/**
 * No model or tokenizer is counting here. The numbers are samples, and the
 * button adds a 40,000-token file so the meter passes its two thresholds.
 */
export default function ContextMeterDemo() {
  const [addedFiles, setAddedFiles] = React.useState(0)
  const files = sampleBase.files + addedFiles * SAMPLE_FILE_TOKENS
  const used = sampleBase.system + sampleBase.messages + files

  return (
    <div className="flex w-full max-w-lg min-w-0 flex-col gap-4">
      <div className="@container/meter overflow-hidden rounded-[var(--hui-radius-4)] border border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-panel,var(--hui-color-background-base-primary))] shadow-[var(--hui-shadow-feather)]">
        <div className="flex min-w-0 items-center gap-3 px-4 pt-4">
          <Files aria-hidden="true" strokeWidth={1.6} className="hidden size-5 shrink-0 text-[var(--hui-color-foreground-base-secondary)] @min-[18rem]/meter:block" />
          <div className="min-w-0 flex-1">
            <p className="m-0 [overflow-wrap:anywhere] text-[var(--hui-color-foreground-base-primary)] [font-size:16px] [letter-spacing:-0.02em] [font-weight:var(--hui-font-weight-semibold)] [line-height:1.375]">
              March export
            </p>
            <p className="m-0 mt-0.5 text-[var(--hui-color-foreground-base-secondary)] tabular-nums [font-size:13px] [letter-spacing:-0.006em] [line-height:18px]">
              {`${2 + addedFiles} files attached`}
            </p>
          </div>
          <ContextMeter
            className="rounded-full bg-[var(--hui-color-background-base-secondary)] px-3"
            used={used}
            limit={SAMPLE_LIMIT}
            parts={[
              { label: "System prompt", tokens: sampleBase.system },
              { label: "Messages", tokens: sampleBase.messages },
              { label: "Files", tokens: files },
            ]}
            cost="$0.42"
            note="Sample figures. Nothing is counting tokens in this preview."
          />
        </div>
        <p className="m-0 px-4 py-4 text-pretty text-[var(--hui-color-foreground-base-primary)] [font-size:15px] [letter-spacing:-0.012em] [line-height:1.55]">
          Rounding each line separately can shift the total by a cent. Sum the original line items and round the final amount.
        </p>
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-secondary)] px-4 py-3">
          <Button variant="outline" size="sm" onClick={() => setAddedFiles(addedFiles + 1)}>
            <Plus aria-hidden="true" strokeWidth={1.75} />
            Add a 40,000-token file
          </Button>
          <Button variant="ghost" size="sm" disabled={addedFiles === 0} onClick={() => setAddedFiles(0)}>
            Reset
          </Button>
        </div>
      </div>
    </div>
  )
}
