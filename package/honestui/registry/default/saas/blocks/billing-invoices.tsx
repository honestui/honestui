"use client"

import * as React from "react"
import {
  Receipt,
  Building2,
  Check,
  ChevronDown,
  CreditCard,
  Download,
  LoaderCircle,
  Search,
  TriangleAlert,
  X,
} from "honestui/icons"
import { AnimatePresence, motion, MotionConfig } from "motion/react"

import { BillingPaper, BillingPaperHeader } from "@/registry/default/blocks/components/billing-paper"
import {
  PAGE,
  PAGE_TITLE,
  PANEL,
  WorkspaceBar,
  type PageNavigation,
} from "@/registry/default/blocks/components/saas-page"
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

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]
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
const OVERAGES: Record<string, number> = {
  "2025-11": 40,
  "2026-06": 64,
  "2026-09": 120,
  "2026-10": 212,
  "2026-11": 88,
}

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
      {
        label: "Team plan, monthly",
        detail: `1–${new Date(year, month + 1, 0).getDate()} ${MONTHS[month].slice(0, 3)}`,
        quantity: seats,
        unitPrice: SEAT_PRICE,
        amount: seats * SEAT_PRICE,
      },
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
  "[--caution:#a85400] [--card:0_0_0_1px_rgb(15_23_42/0.08),0_2px_4px_rgb(15_23_42/0.04),0_16px_32px_-24px_rgb(15_23_42/0.18)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.2)] [--rule:rgb(0_0_0/0.08)] [--wash:#f5f5f6] [--stage:#f5f5f6] [--sheet:#ffffff] [--fold:#e9e9eb] [--sheet-edge:rgb(0_0_0/0.2)] [--sheet-line:rgb(0_0_0/0.15)] [--tab:#ffffff] [--bar-fill:#d9d9dc] [--bar:#1b1b1d] [--bar-ink:#ffffff] [--bar-hover:rgb(255_255_255/0.1)] [--hover:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_3.5%,var(--hui-color-background-base-primary))] dark:[--caution:#ffb454] dark:[--card:inset_0_0_0_1px_rgb(255_255_255/0.1),0_4px_12px_-4px_rgb(0_0_0/0.28)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.14),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--wash:#1e1e20] dark:[--stage:#1b1b1d] dark:[--sheet:#232325] dark:[--fold:#2e2e31] dark:[--sheet-edge:rgb(255_255_255/0.22)] dark:[--sheet-line:rgb(255_255_255/0.16)] dark:[--tab:#1e1e20] dark:[--bar-fill:#3a3a3d] dark:[--bar:#2b2b2e] dark:[--hover:color-mix(in_oklch,var(--hui-color-foreground-base-primary)_4.5%,var(--hui-color-background-base-primary))]"

const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"
const LABEL = "m-0 text-[13px] leading-5 font-normal text-[var(--hui-color-foreground-base-secondary)]"
const BAR_BUTTON =
  "text-[var(--bar-ink)] no-underline hover:bg-[var(--bar-hover)] hover:no-underline hover:text-[var(--bar-ink)] focus-visible:[outline-color:var(--bar-ink)]"

const moneyFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })

function money(value: number) {
  return moneyFormat.format(value)
}

function saveFile(filename: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type: type + ";charset=utf-8" }))
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function csvCell(value: string | number) {
  if (typeof value === "number") return value.toFixed(2)
  const text = /^\s*[=+@-]/.test(value) ? "'" + value : value
  return '"' + text.replaceAll('"', '""') + '"'
}

function localDay() {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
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
      <span className="text-[0.62em] tracking-[-0.01em] text-[var(--hui-color-foreground-base-secondary)]">
        .{fraction}
      </span>
    </span>
  )
}

/* -------------------------------------------------------------------------------------------------
 * The statement sheet and document mark, shared by the billing blocks
 * -----------------------------------------------------------------------------------------------*/

function InvoiceSheet({
  invoice,
  taxRate,
  taxLabel,
  billedTo,
}: {
  invoice: Invoice
  taxRate: number
  taxLabel: string
  billedTo: string
}) {
  const { subtotal, tax, total } = totals(invoice, taxRate)
  const paidAttempt = invoice.attempts?.find((attempt) => attempt.outcome === "paid")
  return (
    <BillingPaper className="px-4 py-5 sm:px-7 sm:py-6">
      <BillingPaperHeader>
        <p className="m-0 text-right text-[13px] leading-4 text-[var(--hui-color-foreground-base-secondary)]">
          {invoice.number}
        </p>
      </BillingPaperHeader>
      <div className="mt-5 grid gap-x-8 gap-y-4 text-[13px] leading-[18px] sm:grid-cols-2">
        <div className="min-w-0">
          <p className="m-0 text-[var(--hui-color-foreground-base-secondary)]">Billed to</p>
          <p className="m-0 mt-0.5 whitespace-pre-line">{billedTo}</p>
        </div>
        <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 sm:justify-self-end">
          <dt className="text-[var(--hui-color-foreground-base-secondary)]">Issued</dt>
          <dd className="m-0 tabular-nums">{shortDate(invoice.date, true)}</dd>
          <dt className="text-[var(--hui-color-foreground-base-secondary)]">For</dt>
          <dd className="m-0">{invoice.period}</dd>
          <dt className="text-[var(--hui-color-foreground-base-secondary)]">
            {invoice.status === "paid" ? "Paid with" : "Charged to"}
          </dt>
          <dd className="m-0">{invoice.paidWith}</dd>
        </dl>
      </div>
      <table className="mt-5 w-full border-collapse text-[13px] leading-5">
        <caption className="sr-only">Lines on {invoice.number}</caption>
        <thead>
          <tr className="text-[13px] leading-4 text-[var(--hui-color-foreground-base-secondary)]">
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
                {line.detail ? (
                  <span className="block text-[var(--hui-color-foreground-base-secondary)]">{line.detail}</span>
                ) : null}
                {line.quantity !== undefined && line.unitPrice !== undefined ? (
                  <span className="block tabular-nums text-[var(--hui-color-foreground-base-secondary)] sm:hidden">
                    {line.quantity} × {money(line.unitPrice)}
                  </span>
                ) : null}
              </td>
              <td className="py-2.5 ps-4 text-right tabular-nums text-[var(--hui-color-foreground-base-secondary)] max-sm:hidden">
                {line.quantity ?? ""}
              </td>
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
            [
              `${taxLabel} ${Number((taxRate * 100).toFixed(4))}%`,
              money(tax),
              "pt-1 text-[var(--hui-color-foreground-base-secondary)]",
            ],
            [invoice.status === "paid" ? "Paid" : "Due", money(total), "pt-3 text-[14px] font-medium"],
          ].map(([label, value, style], index) => (
            <tr key={label} className={index === 0 ? "border-t-[0.5px] border-[var(--rule)]" : undefined}>
              <th scope="row" colSpan={3} className={cn("text-right font-normal max-sm:hidden", style)}>
                {label}
              </th>
              <th scope="row" className={cn("text-left font-normal sm:hidden", style)}>
                {label}
              </th>
              <td
                className={cn(
                  "ps-4 text-right tabular-nums",
                  style,
                  "text-[var(--hui-color-foreground-base-primary)]"
                )}
              >
                {value}
              </td>
            </tr>
          ))}
        </tfoot>
      </table>
      {invoice.status === "paid" ? (
        <p className="m-0 mt-5 flex items-center gap-2 text-[13px] leading-4 text-[var(--hui-color-foreground-base-secondary)]">
          <Check aria-hidden="true" className="size-3.5 text-[var(--hui-color-foreground-base-primary)]" />
          Paid with {invoice.paidWith} on {shortDate(paidAttempt?.date ?? invoice.date, true)}
        </p>
      ) : null}
    </BillingPaper>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Paying a failed invoice
 * -----------------------------------------------------------------------------------------------*/

function Recovery({
  invoice,
  total,
  cards,
  transferDetails,
  busy,
  onPay,
}: {
  busy: boolean
  invoice: Invoice
  total: number
  cards: string[]
  transferDetails?: React.ReactNode
  onPay: (method: string) => Promise<void>
}) {
  const [method, setMethod] = React.useState(cards[0] ?? "transfer")
  const [error, setError] = React.useState(false)
  const [state, setState] = React.useState<"idle" | "working">("idle")
  const headingId = React.useId()

  if (invoice.status === "transfer") {
    return (
      <div className="text-[13px] leading-5">
        <p className="m-0 font-medium">Waiting for your transfer</p>
        <p className="m-0 mt-1 text-[var(--hui-color-foreground-base-secondary)]">
          Send {money(total)} with {invoice.number} as the reference. Retries are off for this invoice.
        </p>
        <div className="mt-3 rounded-[var(--hui-radius-3)] bg-[var(--wash)] px-3 py-3 [overflow-wrap:anywhere]">
          {transferDetails ?? "Contact your billing team for transfer instructions."}
        </div>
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
              <span
                aria-hidden="true"
                className="absolute top-[14px] bottom-0 left-[4px] w-px bg-[var(--rule)]"
              />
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
              <span
                className={
                  attempt.outcome === "declined"
                    ? "text-[var(--caution)]"
                    : "text-[var(--hui-color-foreground-base-secondary)]"
                }
              >
                {" "}
                ·{" "}
                {attempt.note ??
                  (attempt.outcome === "paid"
                    ? "Paid"
                    : attempt.outcome === "declined"
                      ? "Declined"
                      : "Next try")}
              </span>
            </span>
          </li>
        ))}
      </ol>

      <RadioGroup
        disabled={busy || state === "working"}
        aria-labelledby={headingId}
        value={method}
        onValueChange={(value) => {
          setMethod(String(value))
          setError(false)
        }}
        className="-mx-3 mt-4 gap-1"
      >
        {(transferDetails ? [...cards, "transfer"] : cards).map((option) => {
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
                  <Building2
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-[var(--hui-color-foreground-base-secondary)]"
                  />
                ) : (
                  <CreditCard
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-[var(--hui-color-foreground-base-secondary)]"
                  />
                )}
                <span className="min-w-0">
                  <span className="block text-[13px] leading-5 font-medium">
                    {option === "transfer" ? "Bank transfer" : option}
                  </span>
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

      {error && (
        <p role="alert" className="mt-3 text-sm text-[var(--hui-color-foreground-danger-primary)]">
          Payment could not be confirmed. Check the invoice status before trying again.
        </p>
      )}
      {!cards.length && !transferDetails && <p className={SECONDARY}>No payment method available.</p>}
      <Button
        className="mt-4 w-full"
        disabled={busy || state === "working" || (!cards.length && !transferDetails)}
        onClick={async () => {
          setError(false)
          setState("working")
          try {
            await onPay(method)
          } catch {
            setError(true)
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
  /** Supply your own transfer instructions to offer that option for real invoices. */
  transferDetails?: React.ReactNode
  /** Called to pay a failed invoice. Resolve when paid; reject if declined. */
  onPay?: (invoice: Invoice, method: string) => Promise<void>
  /** Called to download an invoice. Defaults to saving a text copy. */
  onDownload?: (invoice: Invoice) => void | Promise<void>
  /** ISO date for the payment history. Defaults to the local day for supplied invoices. */
  today?: string
  navigation?: PageNavigation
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
  cards = initialInvoices === EXAMPLE_INVOICES ? ["Visa ending 4242"] : [],
  transferDetails = initialInvoices === EXAMPLE_INVOICES
    ? "Example only. No transfer will be made."
    : undefined,
  onPay,
  onDownload,
  today,
  navigation,
  className,
}: BillingInvoicesProps) {
  const titleId = React.useId()
  const stripId = React.useId()
  const listId = React.useId()
  const [invoices, setInvoices] = React.useState(initialInvoices)
  const years = [...new Set(invoices.map((invoice) => invoice.date.slice(0, 4)))].sort().reverse()
  const [year, setYear] = React.useState(
    defaultYear && years.includes(defaultYear) ? defaultYear : (years[0] ?? "")
  )
  const failed = invoices.filter((invoice) => invoice.date.startsWith(year) && invoice.status !== "paid")
  const [open, setOpen] = React.useState<string | null>(failed[0]?.number ?? null)
  const [notice, setNotice] = React.useState("")
  const rowRefs = React.useRef<Record<string, HTMLButtonElement | null>>({})

  const search = React.useRef<HTMLInputElement>(null)
  const [query, setQuery] = React.useState("")
  const [unpaidOnly, setUnpaidOnly] = React.useState(false)
  const [downloading, setDownloading] = React.useState<string | null>(null)
  const [paying, setPaying] = React.useState<string | null>(null)
  const yearInvoices = invoices.filter((invoice) => invoice.date.startsWith(year))
  const byMonth = Array.from({ length: 12 }, (_, month) => {
    const entries = yearInvoices.filter((invoice) => parseDate(invoice.date).getMonth() === month)
    if (!entries.length) return null
    const outstanding = entries.find((invoice) => invoice.status !== "paid")
    return {
      count: entries.length,
      invoice: outstanding ?? entries[0],
      total: cents(entries.reduce((sum, entry) => sum + totals(entry, taxRate).total, 0)),
      unpaid: Boolean(outstanding),
    }
  })
  const terms = query.toLowerCase().trim().split(/\s+/)
  const results = yearInvoices.filter((invoice) => {
    if (unpaidOnly && invoice.status === "paid") return false
    const text = [
      invoice.number,
      invoice.date,
      invoice.period,
      invoice.paidWith,
      invoice.status,
      money(totals(invoice, taxRate).total),
      ...invoice.lines.map((line) => line.label),
    ]
      .join(" ")
      .toLowerCase()
    return terms.every((term) => text.includes(term))
  })
  const resetFilters = () => {
    setQuery("")
    setUnpaidOnly(false)
  }
  const paid = yearInvoices.filter((invoice) => invoice.status === "paid")
  const paidTotal = cents(paid.reduce((sum, invoice) => sum + totals(invoice, taxRate).total, 0))
  const owed = cents(failed.reduce((sum, invoice) => sum + totals(invoice, taxRate).total, 0))
  const highest = Math.max(1, ...byMonth.map((month) => month?.total ?? 0))
  const paidMonths = new Set(paid.map((invoice) => invoice.date.slice(0, 7))).size
  const [pointedMonth, setPointedMonth] = React.useState<number | null>(null)
  const preview = pointedMonth === null ? null : byMonth[pointedMonth]
  const average = paidMonths ? paidTotal / paidMonths : 0
  const firstInvoice = invoices[invoices.length - 1]
  const activeMonth = (() => {
    const invoice = yearInvoices.find((item) => item.number === open)
    return invoice ? parseDate(invoice.date).getMonth() : null
  })()
  const [focusMonth, setFocusMonth] = React.useState<number>(() =>
    byMonth.findLastIndex((invoice) => invoice !== null)
  )

  const openInvoice = (invoice: Invoice, scroll = false) => {
    resetFilters()
    setOpen(invoice.number)
    if (scroll)
      requestAnimationFrame(() =>
        rowRefs.current[invoice.number]?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
          block: "nearest",
        })
      )
  }

  const changeYear = (next: string) => {
    resetFilters()
    setYear(next)
    setPointedMonth(null)
    const list = invoices.filter((invoice) => invoice.date.startsWith(next))
    setOpen(list.find((invoice) => invoice.status !== "paid")?.number ?? null)
    setFocusMonth(Math.max(0, ...list.map((invoice) => parseDate(invoice.date).getMonth())))
  }

  const exportResults = () => {
    const rows = results.map((invoice) => {
      const { subtotal, tax, total } = totals(invoice, taxRate)
      return [invoice.number, invoice.date, invoice.period, invoice.status, subtotal, tax, total]
        .map(csvCell)
        .join(",")
    })
    const header = "Invoice,Issued,Period,Status,Subtotal,Tax,Total"
    saveFile(`invoices-${year}.csv`, [header, ...rows].join("\r\n"), "text/csv")
    setNotice(`Exported ${results.length} ${results.length === 1 ? "invoice" : "invoices"} for ${year}.`)
  }

  const download = async (invoice: Invoice) => {
    if (downloading) return
    if (onDownload) {
      setDownloading(invoice.number)
      try {
        await onDownload(invoice)
      } catch {
        setNotice(`Couldn’t download ${invoice.number}. Try again.`)
      } finally {
        setDownloading(null)
      }
      return
    }
    const { subtotal, tax, total } = totals(invoice, taxRate)
    const text = [
      `Recto invoice ${invoice.number}`,
      `Issued ${shortDate(invoice.date, true)} for ${invoice.period}`,
      "",
      billedTo,
      "",
      ...invoice.lines.map(
        (line) =>
          `${line.label}${line.quantity !== undefined ? ` (${line.quantity} × ${money(line.unitPrice ?? 0)})` : ""}: ${money(line.amount)}`
      ),
      "",
      `Subtotal: ${money(subtotal)}`,
      `${taxLabel} ${Number((taxRate * 100).toFixed(4))}%: ${money(tax)}`,
      `Total: ${money(total)}`,
    ].join("\n")
    saveFile(`${invoice.number}.txt`, text, "text/plain")
    setNotice(`Downloaded ${invoice.number}.`)
  }

  const pay = async (invoice: Invoice, method: string) => {
    if (paying) return
    const total = totals(invoice, taxRate).total
    if (method === "transfer") {
      setInvoices((list) =>
        list.map((item) => (item.number === invoice.number ? { ...item, status: "transfer" } : item))
      )
      setNotice(`${invoice.number} is waiting for a bank transfer.`)
      return
    }
    setPaying(invoice.number)
    try {
      await (onPay ? onPay(invoice, method) : new Promise((resolve) => setTimeout(resolve, 900)))
    } catch (error) {
      setNotice(`Couldn’t confirm payment for ${invoice.number}. Check its status before retrying.`)
      throw error
    } finally {
      setPaying(null)
    }
    const paidOn = today ?? (initialInvoices === EXAMPLE_INVOICES ? "2026-12-07" : localDay())
    setInvoices((list) =>
      list.map((item) =>
        item.number === invoice.number
          ? {
              ...item,
              status: "paid",
              paidWith: method,
              attempts: [
                ...(item.attempts ?? []).filter((attempt) => attempt.outcome !== "scheduled"),
                { date: paidOn, outcome: "paid", note: `Paid with ${method}` },
              ],
            }
          : item
      )
    )
    setNotice(
      onPay
        ? `Paid ${money(total)} with ${method}.`
        : `Demo payment of ${money(total)} recorded. No charge was made.`
    )
  }

  const activeInvoice = yearInvoices.find((item) => item.number === open)
  const activeGroup = activeMonth === null ? null : byMonth[activeMonth]

  const onStripKey = (event: React.KeyboardEvent) => {
    const forward = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1
    const step = event.key === "ArrowRight" ? forward : event.key === "ArrowLeft" ? -forward : 0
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
    const month = byMonth[next]
    if (month) openInvoice(month.invoice)
    requestAnimationFrame(() => (document.getElementById(`${stripId}-${next}`) as HTMLElement | null)?.focus())
  }

  if (!invoices.length) {
    return (
      <section
        aria-labelledby={titleId}
        className={cn("mx-auto w-full max-w-xl px-6 py-12 text-center", className)}
      >
        <h2 id={titleId} className="text-lg font-medium">
          No invoices yet
        </h2>
        <p className={SECONDARY}>Invoices for {workspace} will appear here after the first billing cycle.</p>
      </section>
    )
  }

  return (
    <section aria-labelledby={titleId} className={cn(TOKENS, PAGE, className)}>
      <WorkspaceBar navigation={navigation} />
      <MotionConfig reducedMotion="user">
        <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
          <div className="flex min-w-0 flex-1 basis-64 flex-col gap-1">
            <h2 id={titleId} data-slot="page-title" className={PAGE_TITLE}>
              Invoices
            </h2>
            <p className="m-0 text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">
              Every invoice for {workspace} since{" "}
              {firstInvoice
                ? `${MONTHS[parseDate(firstInvoice.date).getMonth()]} ${firstInvoice.date.slice(0, 4)}`
                : "the start"}
              . Copies go to {billingEmail}.
            </p>
          </div>
          <Tabs
            value={year}
            onValueChange={(value) => changeYear(String(value))}
            className="w-auto max-w-full overflow-x-auto"
          >
            <TabsList
              aria-label="Year"
              className="w-auto gap-0.5 bg-[var(--neutral)] p-1"
              indicatorClassName="rounded-[8px] bg-[var(--tab)] shadow-[var(--card)]"
            >
              {years.map((item) => (
                <TabsTab
                  key={item}
                  value={item}
                  className="h-8 flex-none gap-1.5 rounded-[8px] px-2.5 text-[13px] leading-5"
                >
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
        <section aria-labelledby={stripId} className={cn(PANEL, "mt-6 px-4 pt-5 pb-4 sm:px-6 sm:pt-6")}>
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <div>
              <h3 id={stripId} data-slot="section-title" className={LABEL}>
                Paid in {year}
              </h3>
              <p className="m-0 mt-0.5 text-[36px] leading-[44px] font-semibold tracking-tight">
                <Money value={paidTotal} />
              </p>
            </div>
            <dl className="m-0 flex flex-wrap gap-x-6 gap-y-2 pb-1.5 text-[13px] leading-5">
              <div>
                <dt className="text-[var(--hui-color-foreground-base-secondary)]">
                  <span
                    aria-hidden="true"
                    className="me-2 inline-block w-5 align-middle border-t border-dashed border-[var(--ink-blue)]"
                  />
                  Average month
                </dt>
                <dd className="m-0 text-[19px] leading-6 font-medium tracking-[-0.02em] tabular-nums">
                  {money(average)}
                </dd>
              </div>
              {owed > 0 ? (
                <div>
                  <dt className="text-[var(--hui-color-foreground-base-secondary)]">To pay</dt>
                  <dd className="m-0 text-[19px] leading-6 font-medium tracking-[-0.02em] tabular-nums text-[var(--caution)]">
                    {money(owed)}
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>

          <div
            role="toolbar"
            aria-label={`Invoices by month, ${year}`}
            aria-orientation="horizontal"
            onKeyDown={onStripKey}
            className="relative isolate mt-3 grid grid-cols-12 gap-1 sm:gap-2"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-6 -z-10 grid h-[108px] grid-rows-3 border-b border-[var(--line)]"
            >
              {[0, 1, 2].map((i) => (
                <span key={i} className="border-t border-[var(--line)]" />
              ))}
            </span>
            {average > 0 && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-[var(--ink-blue)] opacity-70"
                style={{ bottom: `calc(1.5rem + ${(average / highest) * 108}px)` }}
              />
            )}
            {byMonth.map((group, month) => {
              const active = activeMonth === month
              if (!group) {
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
              const { total, unpaid: late, invoice, count } = group
              const label = count > 1 ? `${MONTHS[month]} ${year}, ${count} invoices` : invoice.period
              return (
                <button
                  key={month}
                  id={`${stripId}-${month}`}
                  type="button"
                  tabIndex={month === focusMonth ? 0 : -1}
                  onPointerEnter={() => setPointedMonth(month)}
                  onPointerLeave={() => setPointedMonth(null)}
                  onFocus={() => setPointedMonth(month)}
                  onBlur={() => setPointedMonth(null)}
                  aria-pressed={active}
                  aria-label={`${label}, ${money(total)}, ${late ? "payment due" : "paid"}`}
                  onClick={() => {
                    setFocusMonth(month)
                    openInvoice(invoice, true)
                  }}
                  className="group flex cursor-pointer flex-col items-center rounded-[var(--hui-radius-2)] outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2"
                >
                  <span className="relative flex h-[132px] w-full items-end justify-center">
                    <span
                      className={cn(
                        "absolute left-1/2 z-20 -translate-x-1/2 rounded-md bg-[var(--surface)] px-1 text-[12px] leading-4 whitespace-nowrap tabular-nums motion-safe:transition-opacity max-sm:hidden",
                        (pointedMonth ?? activeMonth) === month ? "opacity-100" : "opacity-0",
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
                        "block w-full max-w-11 rounded-t-[5px] rounded-b-[1px] motion-safe:transition-colors",
                        late
                          ? "bg-amber-500 bg-[repeating-linear-gradient(135deg,transparent_0_3px,#fff4_3px_5px)] dark:bg-amber-600"
                          : active || pointedMonth === month
                            ? "bg-[var(--hui-color-background-accent-emphasis)]"
                            : "bg-linear-to-t from-[#d6e4ff] to-[#86aaff] dark:from-[#233e6f] dark:to-[#548bfc]"
                      )}
                    />
                  </span>
                  <span
                    className={cn(
                      "mt-2 text-[12px] leading-4",
                      active
                        ? "font-medium text-[var(--hui-color-foreground-base-primary)]"
                        : "text-[var(--hui-color-foreground-base-secondary)]"
                    )}
                  >
                    <span className="max-sm:hidden">{MONTHS[month].slice(0, 3)}</span>
                    <span className="sm:hidden">{MONTHS[month][0]}</span>
                  </span>
                </button>
              )
            })}
          </div>
          <div className="mt-3 flex min-h-7 flex-wrap items-center justify-between gap-1 border-t border-[var(--hui-color-border-base-primary)] pt-3 text-[13px] tabular-nums">
            {preview && pointedMonth !== null ? (
              <>
                <span>
                  {MONTHS[pointedMonth]} {year}
                </span>
                <span className="font-medium">
                  {money(preview.total)} · {preview.unpaid ? "Payment due" : "Paid"}
                </span>
              </>
            ) : activeGroup && activeGroup.count > 1 && activeMonth !== null ? (
              <>
                <span>
                  {MONTHS[activeMonth]} {year} · {activeGroup.count} invoices
                </span>
                <span className="font-medium">
                  {money(activeGroup.total)} · {activeGroup.unpaid ? "Payment due" : "Paid"}
                </span>
              </>
            ) : activeInvoice ? (
              <>
                <span>{activeInvoice.period}</span>
                <span className="font-medium">
                  {money(totals(activeInvoice, taxRate).total)} ·{" "}
                  {activeInvoice.status === "paid"
                    ? "Paid"
                    : activeInvoice.status === "transfer"
                      ? "Awaiting transfer"
                      : "Due"}
                </span>
              </>
            ) : (
              <span className={SECONDARY}>Choose a month to review its invoice.</span>
            )}
          </div>
          {byMonth.some((invoice) => !invoice) ? (
            <p className={cn("m-0 mt-3", SECONDARY)}>Dashed months have no invoices on record.</p>
          ) : null}
        </section>

        {/* Every invoice in the year; one opens into the invoice itself. */}
        <section aria-labelledby={listId} className="mt-6">
          <h3 id={listId} className="sr-only">
            Invoices in {year}
          </h3>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <label className="flex h-9 min-w-0 flex-[1_1_17rem] items-center gap-2 rounded-[10px] border border-[var(--line)] bg-[var(--surface)] shadow-xs sm:max-w-80 px-3 focus-within:[outline:var(--hui-focus-ring)]">
              <Search
                aria-hidden
                className="size-4 shrink-0 text-[var(--hui-color-foreground-base-secondary)]"
              />
              <input
                ref={search}
                type="search"
                aria-label="Find invoices"
                placeholder="Find an invoice"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="min-w-0 flex-1 bg-transparent text-[16px] outline-none sm:text-[14px]"
              />
            </label>
            <Button
              variant={unpaidOnly ? "accent" : "outline"}
              aria-pressed={unpaidOnly}
              onClick={() => setUnpaidOnly((value) => !value)}
            >
              Unpaid <span className="tabular-nums">{failed.length}</span>
            </Button>
            <Button className="ms-auto" variant="outline" onClick={exportResults} disabled={!results.length}>
              <Download aria-hidden className="size-4" /> Export CSV
            </Button>
          </div>
          <p role="status" className={cn("mb-2 tabular-nums", SECONDARY)}>
            {results.length} of {yearInvoices.length} invoices
            {results.length > 0 && (query.trim() || unpaidOnly)
              ? ` · ${money(cents(results.reduce((sum, item) => sum + totals(item, taxRate).total, 0)))} total`
              : ""}
          </p>
          {!results.length && (
            <div className="flex flex-col items-center gap-3 py-10 text-center text-sm">
              <p>
                {unpaidOnly && !failed.length
                  ? "All invoices for this year are paid."
                  : "No invoices match these filters."}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  resetFilters()
                  search.current?.focus()
                }}
              >
                Clear filters
              </Button>
            </div>
          )}
          <ul
            className={cn(PANEL, "m-0 flex list-none flex-col divide-y divide-[var(--line)] p-0 empty:hidden")}
          >
            {results.map((invoice) => {
              const { total } = totals(invoice, taxRate)
              const isOpen = open === invoice.number
              const seatsLine = invoice.lines[0]
              const extra = invoice.lines.length - 1
              const panelId = `${listId}-${invoice.number}`
              return (
                <li
                  key={invoice.number}
                  className={cn(
                    "rounded-none first:rounded-t-[17px] last:rounded-b-[17px] motion-safe:transition-colors",
                    isOpen ? "bg-[var(--stage)]" : "hover:bg-[var(--hover)]"
                  )}
                >
                  <div className="relative flex items-center gap-1 pe-2">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute start-4 flex size-9 items-center justify-center rounded-[10px] border border-[var(--line)] bg-[var(--surface)] text-[var(--ink-blue)] max-sm:hidden"
                    >
                      <Receipt className="size-4" />
                    </span>
                    <button
                      ref={(node) => {
                        rowRefs.current[invoice.number] = node
                      }}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => {
                        setFocusMonth(parseDate(invoice.date).getMonth())
                        setOpen(isOpen ? null : invoice.number)
                      }}
                      className={cn(
                        "grid min-w-0 flex-1 cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 rounded-[14px] px-3 py-3 text-left outline-none sm:py-4 sm:ps-16 focus-visible:[outline:var(--hui-focus-ring)] sm:grid-cols-[minmax(0,1fr)_6.5rem_7rem] sm:gap-x-5"
                      )}
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-[14px] leading-5 font-medium">
                          {invoice.period}
                        </span>
                        <span className="block truncate text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
                          {invoice.number} ·{" "}
                          {seatsLine?.quantity != null
                            ? `${seatsLine.quantity} seats`
                            : (seatsLine?.label ?? "No items")}
                          {extra > 0 ? (
                            <span className="max-sm:hidden">{` and ${extra} more ${extra === 1 ? "line" : "lines"}`}</span>
                          ) : (
                            ""
                          )}
                        </span>
                      </span>
                      <span className="text-right text-[14px] leading-5 tabular-nums max-sm:hidden">
                        {money(total)}
                      </span>
                      <span className="flex flex-col items-end text-[13px] leading-5 sm:flex-row sm:items-center sm:justify-start sm:gap-1.5">
                        <span className="text-[14px] tabular-nums sm:hidden">{money(total)}</span>
                        {invoice.status === "paid" ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-emerald-800 dark:text-emerald-300">
                            <Check aria-hidden="true" className="size-3.5" />
                            Paid
                          </span>
                        ) : invoice.status === "transfer" ? (
                          <span className="text-[var(--hui-color-foreground-base-secondary)]">
                            Awaiting transfer
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-1.5 py-0.5 text-amber-900 dark:text-amber-200">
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
                      disabled={Boolean(downloading)}
                      aria-busy={downloading === invoice.number || undefined}
                      onClick={() => download(invoice)}
                    >
                      <Download aria-hidden="true" />
                    </Button>
                    <ChevronDown
                      aria-hidden="true"
                      className={cn(
                        "size-4 shrink-0 text-[var(--hui-color-foreground-base-secondary)] motion-safe:transition-transform max-sm:hidden",
                        isOpen && "rotate-180"
                      )}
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
                          <InvoiceSheet
                            invoice={invoice}
                            taxRate={taxRate}
                            taxLabel={taxLabel}
                            billedTo={billedTo}
                          />
                          <div className="min-w-0 lg:pt-2">
                            {invoice.status === "paid" ? (
                              <div className="flex flex-col gap-4 text-[13px] leading-5">
                                <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                                  <dt className="text-[var(--hui-color-foreground-base-secondary)]">Paid</dt>
                                  <dd className="m-0 tabular-nums">
                                    {shortDate(invoice.attempts?.at(-1)?.date ?? invoice.date, true)}
                                  </dd>
                                  <dt className="text-[var(--hui-color-foreground-base-secondary)]">With</dt>
                                  <dd className="m-0">{invoice.paidWith}</dd>
                                  <dt className="text-[var(--hui-color-foreground-base-secondary)]">Receipt</dt>
                                  <dd className="m-0 [overflow-wrap:anywhere]">Sent to {billingEmail}</dd>
                                </dl>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="self-start"
                                  disabled={Boolean(downloading)}
                                  aria-busy={downloading === invoice.number || undefined}
                                  onClick={() => download(invoice)}
                                >
                                  <Download aria-hidden="true" />
                                  Download
                                </Button>
                              </div>
                            ) : (
                              <Recovery
                                busy={Boolean(paying)}
                                invoice={invoice}
                                total={total}
                                cards={cards}
                                transferDetails={transferDetails}
                                onPay={(method) => pay(invoice, method)}
                              />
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
            Amounts include {taxLabel} at {Number((taxRate * 100).toFixed(4))}%.
          </p>
        </section>

        <p role="status" className="sr-only">
          {notice}
        </p>

        <div className="pointer-events-none sticky bottom-4 z-20 mt-8 flex justify-center sm:bottom-6">
          {notice ? (
            <div className="pointer-events-auto flex max-w-full items-center gap-1 rounded-[14px] bg-[var(--bar)] p-1 ps-4 text-[var(--bar-ink)] shadow-[var(--float)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2">
              <span className="min-w-0 [overflow-wrap:anywhere] py-1.5 pe-2 text-[13px] leading-5">
                {notice}
              </span>
              <Button
                variant="link"
                size="icon-sm"
                aria-label="Dismiss"
                className={BAR_BUTTON}
                onClick={() => setNotice("")}
              >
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
