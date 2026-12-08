"use client"

import * as React from "react"
import { Building2, Check, ChevronDown, CreditCard, Download, LoaderCircle, TriangleAlert, X } from "honestui/icons"
import { AnimatePresence, motion, MotionConfig } from "motion/react"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/default/ui/button"
import { Radio, RadioGroup } from "@/registry/default/ui/radio-group"
import { Tabs, TabsList, TabsTab } from "@/registry/default/ui/tabs"

/* -------------------------------------------------------------------------------------------------
 * Data shapes
 * -----------------------------------------------------------------------------------------------*/

type InvoiceStatus = "paid" | "failed" | "transfer"

interface InvoiceLine {
  label: string
  detail?: string
  quantity?: number
  unitPrice?: number
  amount: number
}

interface PaymentAttempt {
  /** ISO date. */
  date: string
  outcome: "paid" | "declined" | "scheduled"
  note?: string
}

interface Invoice {
  number: string
  /** ISO date the invoice was issued and charged. */
  date: string
  /** What it covers, such as "December 2026". */
  period: string
  lines: InvoiceLine[]
  status: InvoiceStatus
  /** The card or account that paid, or was tried. */
  paidWith: string
  /** Every charge attempt, oldest first. */
  attempts?: PaymentAttempt[]
}

/* -------------------------------------------------------------------------------------------------
 * Example data: Harrow Legal on Team since March 2025, billed on the 1st
 * -----------------------------------------------------------------------------------------------*/

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
const SEAT_PRICE = 15
const SIGNATURE_PRICE = 0.25

/** Seats added, by date. Team started with 5 on 1 March 2025. */
const SEAT_ADDS: [string, number][] = [
  ["2025-04-14", 1],
  ["2025-06-09", 1],
  ["2025-09-22", 1],
  ["2026-02-12", 1],
  ["2026-04-20", 1],
  ["2026-06-08", 1],
  ["2026-09-15", 1],
]

/** Signatures over the plan's 1,000, by the month they were used. */
const OVERAGES: Record<string, number> = { "2025-11": 40, "2026-06": 64, "2026-09": 120, "2026-10": 212, "2026-11": 88 }

function cents(value: number) {
  return Math.round(value * 100) / 100
}

function monthKey(year: number, month: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}`
}

function buildExampleInvoices(): Invoice[] {
  const invoices: Invoice[] = []
  const counters: Record<number, number> = {}
  for (let index = 0; index < 22; index++) {
    const year = 2025 + Math.floor((index + 2) / 12)
    const month = (index + 2) % 12
    const date = `${monthKey(year, month)}-01`
    const seats = 5 + SEAT_ADDS.filter(([day]) => day < date).reduce((sum, [, count]) => sum + count, 0)
    const previous = month === 0 ? monthKey(year - 1, 11) : monthKey(year, month - 1)
    const previousDays = new Date(year, month, 0).getDate()
    const lines: InvoiceLine[] = [
      { label: "Team plan, monthly", detail: `1–${new Date(year, month + 1, 0).getDate()} ${MONTHS[month].slice(0, 3)}`, quantity: seats, unitPrice: SEAT_PRICE, amount: seats * SEAT_PRICE },
    ]
    for (const [day, count] of SEAT_ADDS) {
      if (!day.startsWith(previous)) continue
      const daysLeft = previousDays - Number(day.slice(8)) + 1
      const unit = cents((SEAT_PRICE * daysLeft) / previousDays)
      lines.push({
        label: `${count === 1 ? "Seat" : "Seats"} added ${Number(day.slice(8))} ${MONTHS[Number(day.slice(5, 7)) - 1].slice(0, 3)}`,
        detail: `${daysLeft} of ${previousDays} days`,
        quantity: count,
        unitPrice: unit,
        amount: cents(unit * count),
      })
    }
    if (OVERAGES[previous]) {
      lines.push({
        label: `Extra signatures in ${MONTHS[Number(previous.slice(5)) - 1]}`,
        quantity: OVERAGES[previous],
        unitPrice: SIGNATURE_PRICE,
        amount: cents(OVERAGES[previous] * SIGNATURE_PRICE),
      })
    }
    counters[year] = (counters[year] ?? 0) + 1
    const isLast = index === 21
    invoices.push({
      number: `INV-${year}-${String(counters[year]).padStart(4, "0")}`,
      date,
      period: `${MONTHS[month]} ${year}`,
      lines,
      status: isLast ? "failed" : "paid",
      paidWith: date < "2025-08-01" ? "Mastercard ending 8210" : "Visa ending 4242",
      attempts: isLast
        ? [
            { date: "2026-12-01", outcome: "declined", note: "The bank declined it without a reason" },
            { date: "2026-12-04", outcome: "declined", note: "Declined again" },
            { date: "2026-12-09", outcome: "scheduled", note: "Recto tries once more" },
          ]
        : [{ date, outcome: "paid" }],
    })
  }
  return invoices.reverse()
}

const EXAMPLE_INVOICES = buildExampleInvoices()

/* -------------------------------------------------------------------------------------------------
 * Tokens and formatting
 * -----------------------------------------------------------------------------------------------*/

const TOKENS =
  "[--caution:#a85400] [--card:0_0_0_0.5px_rgb(0_0_0/0.06),0_1px_2px_rgb(0_0_0/0.04),0_16px_32px_-24px_rgb(0_0_0/0.14)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.28)] [--rule:rgb(0_0_0/0.08)] [--wash:#f5f5f6] [--stage:#f5f5f6] [--sheet:#ffffff] [--fold:#e9e9eb] [--sheet-edge:rgb(0_0_0/0.2)] [--sheet-line:rgb(0_0_0/0.15)] [--tab:#ffffff] [--bar-fill:#d9d9dc] [--bar:#1b1b1d] [--bar-ink:#ffffff] [--bar-hover:rgb(255_255_255/0.1)] [--hover:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_3.5%,var(--hui-color-background-base-primary))] dark:[--caution:#ffb454] dark:[--card:inset_0_0_0_0.5px_rgb(255_255_255/0.09)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.12),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--wash:#1e1e20] dark:[--stage:#1b1b1d] dark:[--sheet:#232325] dark:[--fold:#2e2e31] dark:[--sheet-edge:rgb(255_255_255/0.22)] dark:[--sheet-line:rgb(255_255_255/0.16)] dark:[--tab:#1e1e20] dark:[--bar-fill:#3a3a3d] dark:[--bar:#2b2b2e] dark:[--hover:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_4.5%,var(--hui-color-background-base-primary))]"

const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"
const LABEL = "m-0 text-[13px] leading-5 font-normal text-[var(--hui-color-foreground-base-secondary)]"
const BAR_BUTTON =
  "text-[var(--bar-ink)] no-underline hover:bg-[var(--bar-hover)] hover:no-underline hover:text-[var(--bar-ink)] focus-visible:[outline-color:var(--bar-ink)]"

const moneyFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

function money(value: number) {
  return moneyFormat.format(value)
}

function parseDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number)
  return new Date(year, month - 1, day)
}

function shortDate(iso: string, year = false) {
  const date = parseDate(iso)
  return `${date.getDate()} ${MONTHS[date.getMonth()].slice(0, 3)}${year ? ` ${date.getFullYear()}` : ""}`
}

function totals(invoice: Invoice, taxRate: number) {
  const subtotal = cents(invoice.lines.reduce((sum, line) => sum + line.amount, 0))
  const tax = cents(subtotal * taxRate)
  return { subtotal, tax, total: cents(subtotal + tax) }
}

/** Dollars in the ink, cents a step back: the house way of setting money large. */
function Money({ value, className }: { value: number; className?: string }) {
  const [whole, fraction] = money(value).split(".")
  return (
    <span className={cn("tabular-nums", className)}>
      {whole}
      <span className="text-[0.62em] tracking-[-0.01em] text-[var(--hui-color-foreground-base-secondary)]">.{fraction}</span>
    </span>
  )
}

/* -------------------------------------------------------------------------------------------------
 * The statement sheet and document mark, shared by the billing blocks
 * -----------------------------------------------------------------------------------------------*/

function RectoMark() {
  return (
    <span className="flex items-center gap-1.5 text-[14px] leading-5 font-semibold tracking-[-0.01em]">
      <svg aria-hidden="true" viewBox="0 0 14 16" className="h-4 w-3.5" fill="none">
        <path d="M2 .75h7l4.25 4.25v8.25c0 1.1-.9 2-2 2H2c-1.1 0-2-.9-2-2V2.75c0-1.1.9-2 2-2Z" fill="currentColor" />
        <path d="M9 .75V3c0 1.1.9 2 2 2h2.25" stroke="var(--sheet)" strokeWidth="1" />
      </svg>
      Recto
    </span>
  )
}

/** A sheet of paper with a folded corner. */
function Sheet({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("relative rounded-[var(--hui-radius-3)] bg-[var(--sheet)] shadow-[var(--card)]", className)}>
      <span aria-hidden="true" className="absolute -top-px -right-px size-[22px] bg-[var(--stage)] [clip-path:polygon(0_0,100%_0,100%_100%)]" />
      <span aria-hidden="true" className="absolute top-0 right-0 size-[21px] rounded-bl-[4px] bg-[var(--fold)] [clip-path:polygon(0_0,0_100%,100%_100%)]" />
      {children}
    </div>
  )
}

/** A small page with a folded corner and the document's type on it. */
function DocMark({ kind, paid, className }: { kind: string; paid?: boolean; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("relative block h-[34px] w-7 shrink-0", className)}>
      <svg className="absolute inset-0 size-full" fill="none" viewBox="0 0 28 34">
        <path
          d="M4.25.75h14.5l6.5 6.5v22.5a3.5 3.5 0 0 1-3.5 3.5H4.25a3.5 3.5 0 0 1-3.5-3.5V4.25a3.5 3.5 0 0 1 3.5-3.5Z"
          fill="var(--sheet)"
          stroke="var(--sheet-edge)"
          strokeWidth="0.75"
        />
        <path d="M18.75.75v4a2.5 2.5 0 0 0 2.5 2.5h4" stroke="var(--sheet-edge)" strokeWidth="0.75" />
        <rect fill="var(--sheet-line)" height="1.25" rx=".6" width="11" x="5.5" y="10" />
        <rect fill="var(--sheet-line)" height="1.25" rx=".6" width="15" x="5.5" y="13.25" />
        {paid ? (
          <path d="m15.5 17.5 2 2 4-4.5" stroke="var(--hui-color-foreground-base-primary)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.1" />
        ) : (
          <rect fill="var(--caution)" height="1.25" rx=".6" width="9" x="5.5" y="16.5" />
        )}
      </svg>
      <span className="absolute inset-x-0 bottom-[5px] text-center text-[8.5px] leading-none font-semibold tracking-[0.02em] text-[var(--hui-color-foreground-base-secondary)]">
        {kind}
      </span>
    </span>
  )
}

function InvoiceSheet({ invoice, taxRate, taxLabel, billedTo }: { invoice: Invoice; taxRate: number; taxLabel: string; billedTo: string }) {
  const { subtotal, tax, total } = totals(invoice, taxRate)
  const paidAttempt = invoice.attempts?.find((attempt) => attempt.outcome === "paid")
  return (
    <Sheet className="px-4 py-5 sm:px-7 sm:py-6">
      <div className="flex items-start justify-between gap-4 pe-4">
        <RectoMark />
        <p className="m-0 text-right text-[12px] leading-4 text-[var(--hui-color-foreground-base-secondary)]">{invoice.number}</p>
      </div>
      <div className="mt-5 grid gap-x-8 gap-y-4 text-[12px] leading-[18px] sm:grid-cols-2">
        <div className="min-w-0">
          <p className="m-0 text-[var(--hui-color-foreground-base-secondary)]">Billed to</p>
          <p className="m-0 mt-0.5 whitespace-pre-line">{billedTo}</p>
        </div>
        <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 sm:justify-self-end">
          <dt className="text-[var(--hui-color-foreground-base-secondary)]">Issued</dt>
          <dd className="m-0 tabular-nums">{shortDate(invoice.date, true)}</dd>
          <dt className="text-[var(--hui-color-foreground-base-secondary)]">For</dt>
          <dd className="m-0">{invoice.period}</dd>
          <dt className="text-[var(--hui-color-foreground-base-secondary)]">{invoice.status === "paid" ? "Paid with" : "Charged to"}</dt>
          <dd className="m-0">{invoice.paidWith}</dd>
        </dl>
      </div>
      <table className="mt-5 w-full border-collapse text-[13px] leading-5">
        <caption className="sr-only">Lines on {invoice.number}</caption>
        <thead>
          <tr className="text-[12px] leading-4 text-[var(--hui-color-foreground-base-secondary)]">
            <th scope="col" className="pb-2 text-left font-normal">
              Description
            </th>
            <th scope="col" className="pb-2 ps-4 text-right font-normal max-sm:hidden">
              Qty
            </th>
            <th scope="col" className="pb-2 ps-4 text-right font-normal max-sm:hidden">
              Unit
            </th>
            <th scope="col" className="pb-2 ps-4 text-right font-normal">
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          {invoice.lines.map((line) => (
            <tr key={line.label} className="border-t-[0.5px] border-[var(--rule)] align-top">
              <td className="py-2.5 pe-2">
                <span className="block">{line.label}</span>
                {line.detail ? <span className="block text-[var(--hui-color-foreground-base-secondary)]">{line.detail}</span> : null}
                {line.quantity !== undefined && line.unitPrice !== undefined ? (
                  <span className="block tabular-nums text-[var(--hui-color-foreground-base-secondary)] sm:hidden">
                    {line.quantity} × {money(line.unitPrice)}
                  </span>
                ) : null}
              </td>
              <td className="py-2.5 ps-4 text-right tabular-nums text-[var(--hui-color-foreground-base-secondary)] max-sm:hidden">{line.quantity ?? ""}</td>
              <td className="py-2.5 ps-4 text-right tabular-nums text-[var(--hui-color-foreground-base-secondary)] max-sm:hidden">
                {line.unitPrice !== undefined ? money(line.unitPrice) : ""}
              </td>
              <td className="py-2.5 ps-4 text-right tabular-nums">{money(line.amount)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          {[
            ["Subtotal", money(subtotal), "pt-3 text-[var(--hui-color-foreground-base-secondary)]"],
            [`${taxLabel} ${Math.round(taxRate * 100)}%`, money(tax), "pt-1 text-[var(--hui-color-foreground-base-secondary)]"],
            [invoice.status === "paid" ? "Paid" : "Due", money(total), "pt-3 text-[14px] font-medium"],
          ].map(([label, value, style], index) => (
            <tr key={label} className={index === 0 ? "border-t-[0.5px] border-[var(--rule)]" : undefined}>
              <th scope="row" colSpan={3} className={cn("text-right font-normal max-sm:hidden", style)}>
                {label}
              </th>
              <th scope="row" className={cn("text-left font-normal sm:hidden", style)}>
                {label}
              </th>
              <td className={cn("ps-4 text-right tabular-nums", style, "text-[var(--hui-color-foreground-base-primary)]")}>{value}</td>
            </tr>
          ))}
        </tfoot>
      </table>
      {invoice.status === "paid" ? (
        <p className="m-0 mt-5 flex items-center gap-2 text-[12px] leading-4 text-[var(--hui-color-foreground-base-secondary)]">
          <Check aria-hidden="true" className="size-3.5 text-[var(--hui-color-foreground-base-primary)]" />
          Paid with {invoice.paidWith} on {shortDate(paidAttempt?.date ?? invoice.date, true)}
        </p>
      ) : null}
    </Sheet>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Paying a failed invoice
 * -----------------------------------------------------------------------------------------------*/

function Recovery({
  invoice,
  total,
  cards,
  onPay,
}: {
  invoice: Invoice
  total: number
  cards: string[]
  onPay: (method: string) => Promise<void>
}) {
  const [method, setMethod] = React.useState(cards[0] ?? "transfer")
  const [state, setState] = React.useState<"idle" | "working">("idle")
  const headingId = React.useId()

  if (invoice.status === "transfer") {
    return (
      <div className="text-[13px] leading-5">
        <p className="m-0 font-medium">Waiting for your transfer</p>
        <p className="m-0 mt-1 text-[var(--hui-color-foreground-base-secondary)]">
          Send {money(total)} with {invoice.number} as the reference. Retries are off for this invoice.
        </p>
        <dl className="m-0 mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-[var(--hui-radius-3)] bg-[var(--wash)] px-3 py-3 tabular-nums">
          <dt className="text-[var(--hui-color-foreground-base-secondary)]">Account</dt>
          <dd className="m-0">Recto Ltd</dd>
          <dt className="text-[var(--hui-color-foreground-base-secondary)]">Sort code</dt>
          <dd className="m-0">04-00-75</dd>
          <dt className="text-[var(--hui-color-foreground-base-secondary)]">Number</dt>
          <dd className="m-0">41825590</dd>
          <dt className="text-[var(--hui-color-foreground-base-secondary)]">Reference</dt>
          <dd className="m-0">{invoice.number}</dd>
        </dl>
      </div>
    )
  }

  return (
    <div>
      <h4 id={headingId} data-slot="recovery-title" className="m-0 text-[14px] leading-5 font-medium">
        Pay {money(total)}
      </h4>
      <ol className="m-0 mt-3 flex list-none flex-col gap-0 p-0">
        {(invoice.attempts ?? []).map((attempt, index, all) => (
          <li key={attempt.date} className="relative flex gap-3 pb-3 text-[13px] leading-5 last:pb-0">
            {index < all.length - 1 ? (
              <span aria-hidden="true" className="absolute top-[14px] bottom-0 left-[4px] w-px bg-[var(--rule)]" />
            ) : null}
            <span
              aria-hidden="true"
              className={cn(
                "relative mt-[5px] size-[9px] shrink-0 rounded-full",
                attempt.outcome === "declined"
                  ? "bg-[var(--caution)]"
                  : attempt.outcome === "paid"
                    ? "bg-[var(--hui-color-foreground-base-primary)]"
                    : "border-[1.5px] border-dashed border-[var(--hui-color-foreground-base-secondary)]"
              )}
            />
            <span className="min-w-0">
              <span className="tabular-nums">{shortDate(attempt.date)}</span>
              <span className={attempt.outcome === "declined" ? "text-[var(--caution)]" : "text-[var(--hui-color-foreground-base-secondary)]"}>
                {" "}
                · {attempt.note ?? (attempt.outcome === "paid" ? "Paid" : attempt.outcome === "declined" ? "Declined" : "Next try")}
              </span>
            </span>
          </li>
        ))}
      </ol>

      <RadioGroup aria-labelledby={headingId} value={method} onValueChange={(value) => setMethod(String(value))} className="-mx-3 mt-4 gap-1">
        {[...cards, "transfer"].map((option) => {
          const checked = method === option
          return (
            <label
              key={option}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-[var(--hui-radius-3)] px-3 py-2.5 motion-safe:transition-colors",
                checked ? "bg-[var(--wash)]" : "hover:bg-[var(--hover)]"
              )}
            >
              <Radio value={option} className="mt-0.5" />
              <span className="flex min-w-0 flex-1 items-start gap-2">
                {option === "transfer" ? (
                  <Building2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[var(--hui-color-foreground-base-secondary)]" />
                ) : (
                  <CreditCard aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[var(--hui-color-foreground-base-secondary)]" />
                )}
                <span className="min-w-0">
                  <span className="block text-[13px] leading-5 font-medium">{option === "transfer" ? "Bank transfer" : option}</span>
                  <span className={cn("block", SECONDARY)}>
                    {option === "transfer"
                      ? "Get our bank details and pay within 14 days"
                      : option === invoice.paidWith
                        ? "Declined twice. Worth a try if the bank has cleared it."
                        : "On file, not used for this invoice yet"}
                  </span>
                </span>
              </span>
            </label>
          )
        })}
      </RadioGroup>

      <Button
        className="mt-4 w-full"
        disabled={state === "working"}
        onClick={async () => {
          setState("working")
          try {
            await onPay(method)
          } finally {
            setState("idle")
          }
        }}
      >
        {state === "working" ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : null}
        {state === "working" ? "Charging" : method === "transfer" ? "Show bank details" : `Pay ${money(total)}`}
      </Button>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * The block
 * -----------------------------------------------------------------------------------------------*/

interface BillingInvoicesProps {
  /** Every invoice, newest first. */
  invoices?: Invoice[]
  /** The year shown first. Defaults to the newest. */
  defaultYear?: string
  workspace?: string
  billingEmail?: string
  /** The address printed on each invoice. */
  billedTo?: string
  taxRate?: number
  taxLabel?: string
  /** Cards on file that can pay a failed invoice. */
  cards?: string[]
  /** Called to pay a failed invoice. Resolve when paid; reject if declined. */
  onPay?: (invoice: Invoice, method: string) => Promise<void>
  /** Called to download an invoice. Defaults to saving a text copy. */
  onDownload?: (invoice: Invoice) => void
  className?: string
}

function BillingInvoices({
  invoices: initialInvoices = EXAMPLE_INVOICES,
  defaultYear,
  workspace = "Harrow Legal",
  billingEmail = "billing@harrow.co",
  billedTo = "Harrow Legal Ltd\n14 Fenwick Street\nLondon EC2A 4LS\nVAT GB 318 4467 21",
  taxRate = 0.2,
  taxLabel = "VAT",
  cards = ["Visa ending 4242"],
  onPay,
  onDownload,
  className,
}: BillingInvoicesProps) {
  const titleId = React.useId()
  const stripId = React.useId()
  const listId = React.useId()
  const [invoices, setInvoices] = React.useState(initialInvoices)
  const years = [...new Set(invoices.map((invoice) => invoice.date.slice(0, 4)))].sort().reverse()
  const [year, setYear] = React.useState(defaultYear ?? years[0] ?? "")
  const failed = invoices.filter((invoice) => invoice.status !== "paid")
  const [open, setOpen] = React.useState<string | null>(failed[0]?.number ?? null)
  const [notice, setNotice] = React.useState("")
  const rowRefs = React.useRef<Record<string, HTMLButtonElement | null>>({})

  const yearInvoices = invoices.filter((invoice) => invoice.date.startsWith(year))
  const byMonth = Array.from({ length: 12 }, (_, month) => yearInvoices.find((invoice) => parseDate(invoice.date).getMonth() === month) ?? null)
  const paidTotal = cents(yearInvoices.filter((invoice) => invoice.status === "paid").reduce((sum, invoice) => sum + totals(invoice, taxRate).total, 0))
  const owed = cents(failed.reduce((sum, invoice) => sum + totals(invoice, taxRate).total, 0))
  const highest = Math.max(1, ...yearInvoices.map((invoice) => totals(invoice, taxRate).total))
  const firstInvoice = invoices[invoices.length - 1]
  const activeMonth = (() => {
    const invoice = yearInvoices.find((item) => item.number === open)
    return invoice ? parseDate(invoice.date).getMonth() : null
  })()
  const [focusMonth, setFocusMonth] = React.useState<number>(() => byMonth.findLastIndex((invoice) => invoice !== null))

  const openInvoice = (invoice: Invoice, scroll = false) => {
    setOpen(invoice.number)
    if (scroll) requestAnimationFrame(() => rowRefs.current[invoice.number]?.scrollIntoView({ behavior: "smooth", block: "nearest" }))
  }

  const changeYear = (next: string) => {
    setYear(next)
    const list = invoices.filter((invoice) => invoice.date.startsWith(next))
    setFocusMonth(Math.max(0, ...list.map((invoice) => parseDate(invoice.date).getMonth())))
  }

  const download = (invoice: Invoice) => {
    if (onDownload) return onDownload(invoice)
    const { subtotal, tax, total } = totals(invoice, taxRate)
    const text = [
      `Recto invoice ${invoice.number}`,
      `Issued ${shortDate(invoice.date, true)} for ${invoice.period}`,
      "",
      billedTo,
      "",
      ...invoice.lines.map((line) => `${line.label}${line.quantity !== undefined ? ` (${line.quantity} × ${money(line.unitPrice ?? 0)})` : ""}: ${money(line.amount)}`),
      "",
      `Subtotal: ${money(subtotal)}`,
      `${taxLabel} ${Math.round(taxRate * 100)}%: ${money(tax)}`,
      `Total: ${money(total)}`,
    ].join("\n")
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }))
    const link = document.createElement("a")
    link.href = url
    link.download = `${invoice.number}.txt`
    link.click()
    URL.revokeObjectURL(url)
    setNotice(`Downloaded ${invoice.number}.`)
  }

  const pay = async (invoice: Invoice, method: string) => {
    const total = totals(invoice, taxRate).total
    if (method === "transfer") {
      setInvoices((list) => list.map((item) => (item.number === invoice.number ? { ...item, status: "transfer" } : item)))
      setNotice(`${invoice.number} is waiting for a bank transfer.`)
      return
    }
    await (onPay ? onPay(invoice, method) : new Promise((resolve) => setTimeout(resolve, 900)))
    setInvoices((list) =>
      list.map((item) =>
        item.number === invoice.number
          ? {
              ...item,
              status: "paid",
              paidWith: method,
              attempts: [...(item.attempts ?? []).filter((attempt) => attempt.outcome !== "scheduled"), { date: "2026-12-07", outcome: "paid", note: `Paid with ${method}` }],
            }
          : item
      )
    )
    setNotice(`Paid ${money(total)} with ${method}. A receipt is on its way to ${billingEmail}.`)
  }

  const onStripKey = (event: React.KeyboardEvent) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0
    let next = focusMonth
    if (step) {
      for (let month = focusMonth + step; month >= 0 && month < 12; month += step) {
        if (byMonth[month]) {
          next = month
          break
        }
      }
    } else if (event.key === "Home") next = byMonth.findIndex((invoice) => invoice !== null)
    else if (event.key === "End") next = byMonth.findLastIndex((invoice) => invoice !== null)
    else return
    event.preventDefault()
    setFocusMonth(next)
    const invoice = byMonth[next]
    if (invoice) openInvoice(invoice)
    requestAnimationFrame(() => (document.getElementById(`${stripId}-${next}`) as HTMLElement | null)?.focus())
  }

  return (
    <section
      aria-labelledby={titleId}
      className={cn(TOKENS, "relative mx-auto w-full max-w-[72rem] px-4 pt-6 pb-10 text-[var(--hui-color-foreground-base-primary)] sm:px-6 lg:px-10 lg:pt-14", className)}
    >
      <MotionConfig reducedMotion="user">
        <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
          <div className="flex min-w-0 flex-1 basis-64 flex-col gap-1">
            <h2 id={titleId} data-slot="page-title" className="m-0 text-[26px] leading-8 font-medium tracking-[-0.022em]">
              Invoices
            </h2>
            <p className="m-0 text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">
              Every invoice for {workspace} since {firstInvoice ? `${MONTHS[parseDate(firstInvoice.date).getMonth()]} ${firstInvoice.date.slice(0, 4)}` : "the start"}. Copies go to {billingEmail}.
            </p>
          </div>
          <Tabs value={year} onValueChange={(value) => changeYear(String(value))} className="w-auto">
            <TabsList
              aria-label="Year"
              className="w-auto gap-0.5 rounded-none bg-transparent p-0 shadow-none"
              indicatorClassName="rounded-[9px] bg-[var(--tab)] shadow-[var(--card)]"
            >
              {years.map((item) => (
                <TabsTab key={item} value={item} className="h-8 flex-none gap-1.5 rounded-[9px] px-2.5 text-[13px] leading-5">
                  {item}
                  <span className="font-normal tabular-nums text-[var(--hui-color-foreground-base-secondary)]">
                    {invoices.filter((invoice) => invoice.date.startsWith(item)).length}
                  </span>
                </TabsTab>
              ))}
            </TabsList>
          </Tabs>
        </header>

        {/* The year at a glance: each month's invoice is a bar you can open. */}
        <section aria-labelledby={stripId} className="mt-8 lg:mt-10">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <div>
              <h3 id={stripId} data-slot="section-title" className={LABEL}>
                Paid in {year}
              </h3>
              <p className="m-0 mt-0.5 text-[36px] leading-[44px] font-medium tracking-[-0.03em]">
                <Money value={paidTotal} />
              </p>
            </div>
            <dl className="m-0 flex gap-x-8 pb-1.5 text-[13px] leading-5">
              <div>
                <dt className="text-[var(--hui-color-foreground-base-secondary)]">Invoices</dt>
                <dd className="m-0 text-[15px] leading-6 font-medium tabular-nums">{yearInvoices.length}</dd>
              </div>
              <div>
                <dt className="text-[var(--hui-color-foreground-base-secondary)]">Average month</dt>
                <dd className="m-0 text-[15px] leading-6 font-medium tabular-nums">{money(yearInvoices.length ? paidTotal / yearInvoices.filter((invoice) => invoice.status === "paid").length || 0 : 0)}</dd>
              </div>
              {owed > 0 ? (
                <div>
                  <dt className="text-[var(--hui-color-foreground-base-secondary)]">To pay</dt>
                  <dd className="m-0 text-[15px] leading-6 font-medium tabular-nums text-[var(--caution)]">{money(owed)}</dd>
                </div>
              ) : null}
            </dl>
          </div>

          <div role="toolbar" aria-label={`Invoices by month, ${year}`} aria-orientation="horizontal" onKeyDown={onStripKey} className="mt-6 grid grid-cols-12 gap-1 sm:gap-2">
            {byMonth.map((invoice, month) => {
              const total = invoice ? totals(invoice, taxRate).total : 0
              const active = activeMonth === month
              const late = invoice && invoice.status !== "paid"
              if (!invoice) {
                return (
                  <div key={month} className="flex flex-col items-center">
                    <div className="flex h-[132px] w-full items-end justify-center pb-0.5">
                      <span className="h-px w-full max-w-10 border-t border-dashed border-[var(--hui-color-border-base-tertiary)]" />
                    </div>
                    <span className="mt-2 text-[12px] leading-4 text-[var(--hui-color-foreground-base-secondary)]">
                      <span className="max-sm:hidden">{MONTHS[month].slice(0, 3)}</span>
                      <span className="sm:hidden">{MONTHS[month][0]}</span>
                    </span>
                  </div>
                )
              }
              return (
                <button
                  key={month}
                  id={`${stripId}-${month}`}
                  type="button"
                  tabIndex={month === focusMonth ? 0 : -1}
                  aria-pressed={active}
                  aria-label={`${invoice.period}, ${money(total)}, ${invoice.status === "paid" ? "paid" : "not paid"}`}
                  onClick={() => {
                    setFocusMonth(month)
                    openInvoice(invoice, true)
                  }}
                  className="group flex cursor-pointer flex-col items-center rounded-[var(--hui-radius-2)] outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2"
                >
                  <span className="relative flex h-[132px] w-full items-end justify-center">
                    <span
                      className={cn(
                        "absolute left-1/2 -translate-x-1/2 text-[12px] leading-4 whitespace-nowrap tabular-nums motion-safe:transition-opacity max-sm:hidden",
                        active ? "opacity-100" : "opacity-0 group-hover:opacity-100",
                        late ? "text-[var(--caution)]" : "text-[var(--hui-color-foreground-base-primary)]"
                      )}
                      style={{ bottom: `calc(${(total / highest) * 108}px + 6px)` }}
                    >
                      {money(Math.round(total)).replace(".00", "")}
                    </span>
                    <motion.span
                      initial={false}
                      animate={{ height: Math.max(6, (total / highest) * 108) }}
                      transition={{ type: "spring", bounce: 0, duration: 0.45 }}
                      className={cn(
                        "block w-full max-w-8 rounded-t-[5px] rounded-b-[2px] motion-safe:transition-colors",
                        late
                          ? "bg-[var(--caution)]"
                          : active
                            ? "bg-[var(--hui-color-foreground-base-primary)]"
                            : "bg-[var(--bar-fill)] group-hover:bg-[var(--hui-color-foreground-base-secondary)]"
                      )}
                    />
                  </span>
                  <span
                    className={cn(
                      "mt-2 text-[12px] leading-4",
                      active ? "font-medium text-[var(--hui-color-foreground-base-primary)]" : "text-[var(--hui-color-foreground-base-secondary)]"
                    )}
                  >
                    <span className="max-sm:hidden">{MONTHS[month].slice(0, 3)}</span>
                    <span className="sm:hidden">{MONTHS[month][0]}</span>
                  </span>
                </button>
              )
            })}
          </div>
          {byMonth.some((invoice) => !invoice) ? (
            <p className={cn("m-0 mt-3", SECONDARY)}>
              No invoice in the dashed months: {workspace} was on Free{byMonth[11] === null ? " or the month hasn’t been billed yet" : ""}.
            </p>
          ) : null}
        </section>

        {/* Every invoice in the year; one opens into the invoice itself. */}
        <section aria-labelledby={listId} className="mt-12">
          <h3 id={listId} className="sr-only">
            Invoices in {year}
          </h3>
          <ul className="-mx-3 m-0 flex list-none flex-col p-0">
            {yearInvoices.map((invoice) => {
              const { total } = totals(invoice, taxRate)
              const isOpen = open === invoice.number
              const seatsLine = invoice.lines[0]
              const extra = invoice.lines.length - 1
              const panelId = `${listId}-${invoice.number}`
              return (
                <li key={invoice.number} className={cn("rounded-[var(--hui-radius-4)] motion-safe:transition-colors", isOpen && "bg-[var(--wash)]")}>
                  <div className="flex items-center gap-1 pe-2">
                    <button
                      ref={(node) => {
                        rowRefs.current[invoice.number] = node
                      }}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setOpen(isOpen ? null : invoice.number)}
                      className={cn(
                        "grid min-w-0 flex-1 cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 rounded-[var(--hui-radius-4)] px-3 py-3 text-left outline-none focus-visible:[outline:var(--hui-focus-ring)] sm:grid-cols-[auto_minmax(0,1fr)_7rem_6.5rem_7rem] sm:gap-x-5",
                        !isOpen && "hover:bg-[var(--hover)]"
                      )}
                    >
                      <DocMark kind="INV" paid={invoice.status === "paid"} />
                      <span className="min-w-0">
                        <span className="block truncate text-[14px] leading-5 font-medium">{invoice.period}</span>
                        <span className="block truncate text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
                          {invoice.number} · {seatsLine?.quantity ?? 0} seats
                          {extra > 0 ? <span className="max-sm:hidden">{` and ${extra} more ${extra === 1 ? "line" : "lines"}`}</span> : ""}
                        </span>
                      </span>
                      <span className="text-[13px] leading-5 tabular-nums text-[var(--hui-color-foreground-base-secondary)] max-sm:hidden">{shortDate(invoice.date, true)}</span>
                      <span className="text-right text-[14px] leading-5 tabular-nums max-sm:hidden">{money(total)}</span>
                      <span className="flex flex-col items-end text-[13px] leading-5 sm:flex-row sm:items-center sm:justify-start sm:gap-1.5">
                        <span className="text-[14px] tabular-nums sm:hidden">{money(total)}</span>
                        {invoice.status === "paid" ? (
                          <span className="flex items-center gap-1.5 text-[var(--hui-color-foreground-base-secondary)]">
                            <Check aria-hidden="true" className="size-3.5" />
                            Paid
                          </span>
                        ) : invoice.status === "transfer" ? (
                          <span className="text-[var(--hui-color-foreground-base-secondary)]">Awaiting transfer</span>
                        ) : (
                          <span className="flex items-center gap-1.5 text-[var(--caution)]">
                            <TriangleAlert aria-hidden="true" className="size-3.5" />
                            Not paid
                          </span>
                        )}
                      </span>
                    </button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Download ${invoice.number}`}
                      className="text-[var(--hui-color-foreground-base-secondary)] hover:text-[var(--hui-color-foreground-base-primary)]"
                      onClick={() => download(invoice)}
                    >
                      <Download aria-hidden="true" />
                    </Button>
                    <ChevronDown
                      aria-hidden="true"
                      className={cn("size-4 shrink-0 text-[var(--hui-color-foreground-base-secondary)] motion-safe:transition-transform max-sm:hidden", isOpen && "rotate-180")}
                    />
                  </div>

                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        id={panelId}
                        key="panel"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ type: "spring", bounce: 0, duration: 0.35 }}
                        className="overflow-hidden"
                      >
                        <div className="grid gap-6 px-3 pt-1 pb-4 sm:px-4 lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-8 lg:pb-5">
                          <InvoiceSheet invoice={invoice} taxRate={taxRate} taxLabel={taxLabel} billedTo={billedTo} />
                          <div className="min-w-0 lg:pt-2">
                            {invoice.status === "paid" ? (
                              <div className="flex flex-col gap-4 text-[13px] leading-5">
                                <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                                  <dt className="text-[var(--hui-color-foreground-base-secondary)]">Paid</dt>
                                  <dd className="m-0 tabular-nums">{shortDate(invoice.attempts?.at(-1)?.date ?? invoice.date, true)}</dd>
                                  <dt className="text-[var(--hui-color-foreground-base-secondary)]">With</dt>
                                  <dd className="m-0">{invoice.paidWith}</dd>
                                  <dt className="text-[var(--hui-color-foreground-base-secondary)]">Receipt</dt>
                                  <dd className="m-0 [overflow-wrap:anywhere]">Sent to {billingEmail}</dd>
                                </dl>
                                <Button variant="outline" size="sm" className="self-start" onClick={() => download(invoice)}>
                                  <Download aria-hidden="true" />
                                  Download
                                </Button>
                              </div>
                            ) : (
                              <Recovery invoice={invoice} total={total} cards={cards} onPay={(method) => pay(invoice, method)} />
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </li>
              )
            })}
          </ul>
          <p className={cn("m-0 mt-4", SECONDARY)}>
            Amounts include {taxLabel} at {Math.round(taxRate * 100)}%. Use ← → on the months to move between invoices.
          </p>
        </section>

        <p role="status" className="sr-only">
          {notice}
        </p>

        <div className="pointer-events-none sticky bottom-4 z-20 mt-8 flex justify-center sm:bottom-6">
          {notice ? (
            <div className="pointer-events-auto flex max-w-full items-center gap-1 rounded-[14px] bg-[var(--bar)] p-1 ps-4 text-[var(--bar-ink)] shadow-[var(--float)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2">
              <span className="min-w-0 truncate py-1.5 pe-2 text-[13px] leading-5">{notice}</span>
              <Button variant="link" size="icon-sm" aria-label="Dismiss" className={BAR_BUTTON} onClick={() => setNotice("")}>
                <X aria-hidden="true" />
              </Button>
            </div>
          ) : null}
        </div>
      </MotionConfig>
    </section>
  )
}

export { BillingInvoices }
export type { BillingInvoicesProps, Invoice, InvoiceLine, InvoiceStatus, PaymentAttempt }
