"use client"

import { BookOpen, CircleCheck, CircleDashed, Clock, CreditCard, LifeBuoy, Mail } from "honestui/icons"

import { FilterTable } from "@/registry/honest-ai/ai/filter-table"

type AgentTask = { id: string; task: string; owner: keyof typeof ownerIcon; status: "todo" | "running" | "done" }

// Sample tasks.
const sampleTasks: AgentTask[] = [
  { id: "1", task: "Reconcile March invoices", owner: "Billing agent", status: "running" },
  { id: "2", task: "Draft supplier emails", owner: "Outreach agent", status: "todo" },
  { id: "3", task: "Update the runbook", owner: "Docs agent", status: "done" },
  { id: "4", task: "Triage new tickets", owner: "Support agent", status: "running" },
  { id: "5", task: "Archive stale threads", owner: "Support agent", status: "todo" },
]

const statusLabel = { todo: "To do", running: "In progress", done: "Completed" }
const statusIcon = {
  todo: <CircleDashed className="text-[var(--hui-color-foreground-base-secondary)]" />,
  running: <Clock className="text-[var(--hui-attention-11)]" />,
  done: <CircleCheck className="text-[var(--hui-success-11)]" />,
}
const ownerIcon = {
  "Billing agent": <CreditCard />,
  "Outreach agent": <Mail />,
  "Docs agent": <BookOpen />,
  "Support agent": <LifeBuoy />,
}

export default function FilterTableDemo() {
  return (
    <div className="w-full max-w-xl min-w-0">
      <FilterTable
        label="Agent tasks"
        className="@max-[23rem]/filters:[&_[data-column=owner]]:hidden"
        rows={sampleTasks}
        getRowId={(row) => row.id}
        columns={[
          {
            id: "task",
            header: "Task",
            cell: (row) => (
              <span className="grid gap-0.5">
                {row.task}
                <span className="text-[var(--hui-color-foreground-base-secondary)] [font-size:13px] [letter-spacing:-0.006em] [line-height:18px] @min-[23rem]/filters:hidden">
                  <span className="sr-only">Owner </span>{row.owner}
                </span>
              </span>
            ),
          },
          {
            id: "owner",
            header: "Owner",
            cell: (row) => (
              <span className="inline-flex items-center gap-2 [overflow-wrap:normal] text-[var(--hui-color-foreground-base-secondary)] [font-size:13px] [letter-spacing:-0.006em] [line-height:18px]">
                <span aria-hidden="true" className="hidden size-6 shrink-0 place-items-center rounded-[var(--hui-radius-1)] bg-[var(--hui-neutral-3)] text-[var(--hui-color-foreground-base-primary)] @min-[28rem]/filters:grid [&_svg]:size-3.5">
                  {ownerIcon[row.owner]}
                </span>
                {row.owner}
              </span>
            ),
          },
          {
            id: "status",
            header: "Status",
            cell: (row) => (
              <span className="inline-flex items-center gap-1.5 [overflow-wrap:normal] whitespace-nowrap @max-[18rem]/filters:whitespace-normal text-[var(--hui-color-foreground-base-primary)] [font-size:13px] [letter-spacing:-0.006em] [line-height:18px]">
                <span aria-hidden="true" className="flex shrink-0 [&_svg]:size-4">{statusIcon[row.status]}</span>
                {statusLabel[row.status]}
              </span>
            ),
          },
        ]}
        filters={[
          { id: "todo", label: "To do", matches: (row) => row.status === "todo" },
          { id: "running", label: "In progress", matches: (row) => row.status === "running" },
          { id: "done", label: "Completed", matches: (row) => row.status === "done" },
          { id: "blocked", label: "Blocked", matches: () => false },
        ]}
      />
    </div>
  )
}
