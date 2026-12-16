"use client"

import * as React from "react"
import { ChevronsDownUp, ChevronsUpDown } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import { FileTree, type FileTreeNode } from "@/registry/honest-ai/ai/file-tree"

const nodes: FileTreeNode[] = [
  {
    name: "app",
    children: [
      { name: "layout.tsx" },
      { name: "page.tsx", change: "modified" },
      {
        name: "invoices",
        children: [
          { name: "page.tsx", change: "added" },
          { name: "invoice-row.tsx", change: "added" },
        ],
      },
    ],
  },
  {
    name: "lib",
    children: [
      { name: "export.ts", change: "modified" },
      { name: "legacy-export.ts", change: "deleted" },
      { name: "utils.ts" },
    ],
  },
  { name: "public", children: [{ name: "logo.svg" }] },
  { name: "package.json", change: "modified" },
  { name: "README.md" },
]

export default function FileTreeDemo() {
  const [expanded, setExpanded] = React.useState(["app", "app/invoices", "lib"])
  const [selected, setSelected] = React.useState<string | null>("app/invoices/page.tsx")
  return (
    <div className="w-full max-w-[22rem] min-w-0">
      <FileTree
        title="honest-app"
        nodes={nodes}
        expanded={expanded}
        onExpandedChange={setExpanded}
        headerActions={
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={expanded.length ? "Collapse all folders" : "Expand all folders"}
            onClick={() => setExpanded(expanded.length ? [] : ["app", "app/invoices", "lib", "public"])}
          >
            {expanded.length ? <ChevronsDownUp aria-hidden="true" /> : <ChevronsUpDown aria-hidden="true" />}
          </Button>
        }
        selected={selected}
        onSelect={(id) => setSelected(id)}
      />
    </div>
  )
}
