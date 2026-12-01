"use client"

import * as React from "react"

import { PromptBar } from "@/registry/honest-ai/ai/prompt-bar"

// Sample files. They are made here and never leave the page.
const sampleFiles = () => [
  new File(["id,total"], "q3-invoices.csv", { type: "text/csv" }),
  new File(["{}"], "export-settings.json", { type: "application/json" }),
]

/** The files are held in state, so the page can add, remove, or count them. Nothing is uploaded. */
export default function PromptBarAttachmentsExample() {
  const [files, setFiles] = React.useState<File[]>(sampleFiles)
  const [text, setText] = React.useState("Do these totals match the ledger?")

  return (
    <div className="w-full max-w-lg min-w-0">
      <PromptBar
        placeholder="Ask about your files…"
        value={text}
        onValueChange={setText}
        allowAttachments
        accept=".csv,.json,.pdf"
        attachments={files}
        onAttachmentsChange={setFiles}
        onSubmit={() => setFiles([])}
      />
    </div>
  )
}
