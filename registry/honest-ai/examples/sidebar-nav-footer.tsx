"use client"

import * as React from "react"
import { FileText as FileTextIcon, Globe as GlobeIcon } from "honestui/icons"

import { SidebarNav } from "@/registry/honest-ai/ai/sidebar-nav"

// Sample conversations, more than fit.
const sampleThreads = [
  "Billing export rounding",
  "Late invoices in June",
  "Northwind payment terms",
  "March reconciliation",
  "Refund for order 1042",
  "Duplicate credit note",
  "Tax rates by region",
  "Supplier email drafts",
].map((title, index) => ({ id: `t${index + 1}`, title }))

const items = [
  { id: "home", label: "Home", icon: <GlobeIcon /> },
  { id: "files", label: "Files", icon: <FileTextIcon />, badge: "12" },
]

export default function SidebarNavFooterExample() {
  const [activeItem, setActiveItem] = React.useState<string | undefined>("home")
  const [activeThread, setActiveThread] = React.useState<string | undefined>()
  const title =
    sampleThreads.find((thread) => thread.id === activeThread)?.title ??
    items.find((item) => item.id === activeItem)?.label

  return (
    <div className="flex h-96 w-full max-w-lg min-w-0 overflow-hidden rounded-[var(--hui-radius-4)] border-[0.5px] border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-primary)]">
      <SidebarNav
        labels={{ navigation: "Workspace, footer example" }}
        items={items}
        activeItemId={activeItem}
        onNavigate={(itemId) => {
          setActiveItem(itemId)
          setActiveThread(undefined)
        }}
        threads={sampleThreads}
        activeThreadId={activeThread}
        onThreadSelect={(threadId) => {
          setActiveThread(threadId)
          setActiveItem(undefined)
        }}
        footer={
          <div className="flex min-w-0 flex-col px-[var(--hui-space-3)]">
            <span className="truncate [font-weight:var(--hui-font-weight-medium)]">Ana Ruiz</span>
            <span className="truncate text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)]">
              Team plan
            </span>
          </div>
        }
      />
      <div className="flex min-w-0 flex-1 items-center justify-center p-[var(--hui-space-5)]">
        <p role="status" className="m-0 text-center text-[var(--hui-color-foreground-base-secondary)]">
          {title}
        </p>
      </div>
    </div>
  )
}
