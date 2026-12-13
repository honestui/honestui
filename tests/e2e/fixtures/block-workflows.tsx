import { createRoot } from "react-dom/client"

import { ProcessTimelineScrub } from "@/registry/default/marketing/blocks/process-timeline-scrub"
import { BillingInvoices } from "@/registry/default/saas/blocks/billing-invoices"
import { DataApprovalBoard } from "@/registry/default/saas/blocks/data-approval-board"
import { OnboardingFirstRun } from "@/registry/default/saas/blocks/onboarding-first-run"
import { TeamRoles } from "@/registry/default/saas/blocks/team-roles"

const root = createRoot(document.getElementById("root")!)

// Tests control exactly when persistence settles, even if the initiating row closes.
let calls = 0
let pending: { resolve: () => void; reject: () => void } | undefined
function save() {
  calls++
  return new Promise<void>((resolve, reject) => {
    pending = { resolve, reject: () => reject(new Error("Save failed")) }
  })
}

const examples = {
  roles: <TeamRoles onRolesChange={save} />,
  board: <DataApprovalBoard onCardsChange={save} cards={[
    { id: 'a"1', name: "Prototype", kind: "SOW", stage: "Draft", owner: "Nina", approvals: [{ name: "Tim", state: "queued" }] },
  ]} />,
  onboarding: <OnboardingFirstRun onFilesAdded={save} onInvite={save} onSend={save} />,
  invoices: <BillingInvoices
    cards={["Visa"]}
    today="2026-04-23"
    taxRate={0.075}
    onPay={save}
    onDownload={save}
    invoices={[
      { number: "0002", date: "2026-04-20", period: "April additional", lines: [{ label: "Fee", amount: 12 }], status: "failed", paidWith: "Visa" },
      { number: "0001", date: "2026-04-04", period: "April usage", lines: [{ label: "Base", amount: 100 }], status: "paid", paidWith: "Visa" },
      { number: "0000", date: "2026-04-03", period: "April extra", lines: [{ label: "Pro", amount: 50 }], status: "paid", paidWith: "Visa" },
    ]}
  />,
}

export const workflows = {
  mount(name: keyof typeof examples) {
    root.render(examples[name])
  },
  timeline(weeks: number[]) {
    root.render(<ProcessTimelineScrub defaultWeek={40} stages={weeks.map((weeks, i) => ({
      name: `Stage ${i + 1}`, weeks, people: "Team", deliverables: ["Plan", "Drawings"], summary: "Design review",
    }))} />)
  },
  count: () => calls,
  settle(success: boolean) {
    if (!pending) throw new Error("No pending save")
    if (success) pending.resolve()
    else pending.reject()
    pending = undefined
  },
}

Object.assign(window, { workflows })
