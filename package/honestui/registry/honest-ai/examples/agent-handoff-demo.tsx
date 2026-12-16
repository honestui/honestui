"use client"

import * as React from "react"
import { CreditCard, Route } from "honestui/icons"

import { Dialog, DialogBody, DialogHeader, DialogPopup, DialogTitle } from "@/registry/default/ui/dialog"
import { AgentHandoff } from "@/registry/honest-ai/ai/agent-handoff"

export default function AgentHandoffDemo() {
  const [open, setOpen] = React.useState(false)

  return (
    <div className="w-full max-w-xl min-w-0">
      <AgentHandoff
        from={{ name: "Triage", role: "Routes requests", icon: <Route className="text-[var(--hui-accent-11)]" /> }}
        to={{ name: "Billing", role: "Refunds and invoices", icon: <CreditCard className="text-[var(--hui-success-11)]" /> }}
        status="accepted"
        time="2:14 PM"
        reason="Only Billing can issue a refund for a delivered order."
        summary="Maya Chen wants to return order #48213 in its original packaging. She asked if the refund will go back to her card."
        facts={[
          { label: "Customer", value: "Maya Chen · Pro plan" },
          { label: "Order", value: "#48213 · $1,249.00" },
          { label: "Delivered", value: "November 12, 2026" },
          { label: "Return window", value: "Until Dec 12" },
        ]}
        items={[
          { name: "order-48213.json", meta: "2 KB" },
          { name: "conversation.md", meta: "14 messages" },
        ]}
        tokens={1240}
        defaultOpen
        onViewContext={() => setOpen(true)}
      />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogPopup>
          <DialogHeader>
            <DialogTitle>Order #48213</DialogTitle>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-4">
            <p className="m-0 text-[var(--hui-color-foreground-base-secondary)] [font-size:13px] [letter-spacing:-0.006em] [line-height:18px]">Maya Chen · November 14, 2:12 PM</p>
            <p className="m-0 [font-size:15px] [letter-spacing:-0.012em] [line-height:1.55]">
              My order arrived on the 12th. I need to send it back and I still have the box.
              Can you refund the card I used to pay?
            </p>
            <div className="rounded-[var(--hui-radius-3)] bg-[var(--hui-color-background-base-secondary)] p-4">
              <p className="m-0 [font-weight:var(--hui-font-weight-semibold)]">Triage · 2:14 PM</p>
              <p className="m-0 mt-1">
                I found the $1,249.00 order on your account. You have until December 12 to return it.
                I’ll pass your question about the card to Billing.
              </p>
            </div>
          </DialogBody>
        </DialogPopup>
      </Dialog>
    </div>
  )
}
