"use client"

import * as React from "react"

import { CodeView } from "@/registry/honest-ai/ai/code-view"
import { FileTree, type FileTreeNode } from "@/registry/honest-ai/ai/file-tree"

const nodes: FileTreeNode[] = [
  {
    name: "billing",
    children: [{ name: "export.ts", change: "modified" }, { name: "round.ts", change: "added" }],
  },
  { name: "billing.json" },
]

const files: Record<string, string> = {
  "billing/export.ts": `import { roundTotal } from "./round"

export function exportTotal(amounts: number[]) {
  return roundTotal(amounts.reduce((a, b) => a + b, 0))
}`,
  "billing/round.ts": `export function roundTotal(total: number) {
  return Math.round(total * 100) / 100
}`,
  "billing.json": `{
  "currency": "USD"
}`,
}

export default function FileTreeCodeView() {
  const [openFile, setOpenFile] = React.useState("billing/round.ts")

  return (
    <div className="grid w-full max-w-2xl min-w-0 items-start gap-[var(--hui-space-4)] sm:grid-cols-[12rem_minmax(0,1fr)]">
      <FileTree
        title="Changed files"
        nodes={nodes}
        defaultExpanded={["billing"]}
        defaultSelected={openFile}
        onSelect={(id) => {
          // Folders have no contents to show.
          if (id in files) setOpenFile(id)
        }}
      />
      <CodeView filename={openFile} code={files[openFile]} />
    </div>
  )
}
