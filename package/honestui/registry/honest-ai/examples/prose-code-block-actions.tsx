"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import { ProseCodeBlock } from "@/registry/honest-ai/ai/prose-code-block"

const sampleCode = `month,total
2026-01,17840.20
2026-02,16912.75
2026-03,18204.11`

/** Nothing is saved here. The button reports that its handler ran. */
export default function ProseCodeBlockActionsExample() {
  const [isSaved, setIsSaved] = React.useState(false)

  return (
    <div className="w-full max-w-md min-w-0">
      <ProseCodeBlock
        label="totals.csv"
        code={sampleCode}
        actions={
          <Button variant="ghost" size="sm" onClick={() => setIsSaved(!isSaved)}>
            {isSaved ? "Saved" : "Save to files"}
          </Button>
        }
      />
    </div>
  )
}
