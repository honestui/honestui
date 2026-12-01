"use client"

import type { CSSProperties, ReactNode } from "react"

import { SyntaxCode } from "@/registry/honest-ai/lib/prose-syntax-react"

const code = `// Sum first, then round once.
export function exportTotal(rows: Row[]) {
  const total = rows.reduce(sum, 0)
  return total > 0 ? roundTotal(total) : "0.00"
}`

// Theme tokens, so the colors follow light and dark.
const brandColors = {
  "--prose-syntax-keyword": "var(--hui-color-foreground-danger-primary)",
  "--prose-syntax-string": "var(--hui-color-foreground-success-primary)",
  "--prose-syntax-function": "var(--hui-color-foreground-base-primary)",
  "--prose-syntax-type": "var(--hui-color-foreground-base-primary)",
} as CSSProperties

/** The built-in palettes, and one made from your own colors. */
export default function ProseSyntaxColorsExample() {
  return (
    <div className="flex w-full max-w-lg min-w-0 flex-col gap-[var(--hui-space-5)]">
      <Labelled label="Violet">
        <SyntaxCode aria-label="Violet palette" code={code} language="ts" />
      </Labelled>
      <Labelled label="Graphite">
        <SyntaxCode aria-label="Graphite palette" code={code} language="ts" data-syntax-palette="graphite" />
      </Labelled>
      <Labelled label="Your colors">
        <SyntaxCode aria-label="Custom colors" code={code} language="ts" style={brandColors} />
      </Labelled>
    </div>
  )
}

function Labelled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-[var(--hui-space-2)]">
      <p className="m-0 text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)]">
        {label}
      </p>
      {children}
    </div>
  )
}
