"use client"

import { Queue } from "@/registry/honest-ai/ai/queue"

/** Sample messages. Without handlers, the list is read only. */
export default function QueueStates() {
  return (
    <div className="flex w-full max-w-lg min-w-0 flex-col gap-[var(--hui-space-5)]">
      <Queue
        items={[
          { id: "a", text: "Also check the EU invoices from March" },
          {
            id: "b",
            text: "Then draft a summary for the finance channel, with the totals by region, the three largest changes since last month, and a link to the full export.",
            meta: "2 files",
          },
        ]}
        labels={{ title: (count) => `${count} waiting for approval` }}
      />
      <Queue
        defaultOpen={false}
        labels={{ title: (count) => `${count} scheduled follow-ups` }}
        items={[
          { id: "c", text: "Skip anything under $50" },
          { id: "d", text: "Round totals once, at the end" },
          { id: "e", text: "Send the report on Friday" },
        ]}
      />
    </div>
  )
}
