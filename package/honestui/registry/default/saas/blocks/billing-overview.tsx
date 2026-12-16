"use client"

import * as React from "react"
import { ArrowRight, CalendarDays, Check, LoaderCircle, Mail, Plus, TriangleAlert, X } from "honestui/icons"
import { AnimatePresence, motion, MotionConfig } from "motion/react"

import { BillingPaper, BillingPaperHeader } from "@/registry/default/blocks/components/billing-paper"
import { BlockPortrait } from "@/registry/default/blocks/components/block-portrait"
import { PlanMark } from "@/registry/default/blocks/components/plan-mark"
import {
  PAGE,
  PAGE_TITLE,
  PANEL,
  WorkspaceBar,
  type PageNavigation,
} from "@/registry/default/blocks/components/saas-page"
import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/registry/default/ui/avatar"
import { Button } from "@/registry/default/ui/button"
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
} from "@/registry/default/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/registry/default/ui/field"
import { Input } from "@/registry/default/ui/input"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/default/ui/number-field"
import { Textarea } from "@/registry/default/ui/textarea"

/* -------------------------------------------------------------------------------------------------
 * Data shapes
 * -----------------------------------------------------------------------------------------------*/

type AvatarColor =
  | "iris"
  | "gold"
  | "pink"
  | "cyan"
  | "purple"
  | "grass"
  | "sky"
  | "orange"
  | "crimson"
  | "neutral"

interface BillingCard {
  brand: string
  last4: string
  /** MM/YY. */
  expiry: string
  name: string
}

interface BillingPlan {
  name: string
  /** Price of one seat for one month, before tax. */
  seatPrice: number
  cycle: "monthly" | "yearly"
}

/** Someone holding a seat: a member, or an invite that has not been accepted yet. */
interface SeatHolder {
  name: string
  role?: string
  color?: AvatarColor
  /** True while the invite is open. The seat is held for them. */
  invited?: boolean
}

/** Seats added during this period. They are charged for the days left on the next invoice. */
interface SeatChange {
  count: number
  /** ISO date the seats were added. */
  date: string
}

/** A usage charge on the next invoice, such as extra signatures. */
interface UsageCharge {
  label: string
  quantity: number
  unitPrice: number
  /** True until the period closes and the count is final. */
  estimate?: boolean
}

/** A charge that did not go through. */
interface OutstandingCharge {
  number: string
  /** ISO date of the charge. */
  date: string
  amount: number
  reason: string
  /** ISO date Recto tries again on its own. */
  retryOn: string
}

/* -------------------------------------------------------------------------------------------------
 * Example data: Harrow Legal on Team, monthly. Monday 7 December 2026.
 * -----------------------------------------------------------------------------------------------*/

const EXAMPLE_HOLDERS: SeatHolder[] = [
  { name: "Ines Duarte", role: "Legal lead", color: "iris" },
  { name: "Lena Fischer", role: "Legal", color: "grass" },
  { name: "Tomás Aller", role: "Finance", color: "gold" },
  { name: "Sam Okafor", role: "Sales", color: "sky" },
  { name: "Jonas Weck", role: "Operations", color: "cyan" },
  { name: "Mara Osei", role: "Brand", color: "purple" },
  { name: "Priya Nair", role: "Support", color: "pink" },
  { name: "Ana Ruiz", role: "Legal", color: "neutral" },
  { name: "Dev Patel", role: "Sales", color: "neutral" },
  { name: "Hugo Brandt", role: "Finance", color: "neutral" },
  { name: "Wen Li", role: "Operations", color: "neutral" },
  { name: "noor@harrow.co", role: "Invited 4 Dec", invited: true },
]

const EXAMPLE_USAGE: UsageCharge[] = [
  { label: "Extra signatures in December", quantity: 383, unitPrice: 0.25, estimate: true },
]

/* -------------------------------------------------------------------------------------------------
 * Tokens and formatting
 * -----------------------------------------------------------------------------------------------*/

const TOKENS =
  "[--caution:#a85400] [--card:0_0_0_1px_rgb(15_23_42/0.08),0_2px_4px_rgb(15_23_42/0.04),0_16px_32px_-24px_rgb(15_23_42/0.18)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.2)] [--rule:rgb(0_0_0/0.08)] [--wash:#f5f5f6] [--stage:#f5f5f6] [--sheet:#ffffff] [--fold:#e9e9eb] [--plastic:#1b1b1d] [--plastic-ink:#ffffff] [--plastic-dim:rgb(255_255_255/0.6)] [--bar:#1b1b1d] [--bar-ink:#ffffff] [--bar-dim:rgb(255_255_255/0.66)] [--bar-hover:rgb(255_255_255/0.1)] dark:[--caution:#ffb454] dark:[--card:inset_0_0_0_1px_rgb(255_255_255/0.1),0_4px_12px_-4px_rgb(0_0_0/0.28)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.14),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--wash:#1e1e20] dark:[--stage:#1b1b1d] dark:[--sheet:#232325] dark:[--fold:#2e2e31] dark:[--plastic:#2b2b2e] dark:[--bar:#2b2b2e]"

const SECONDARY = "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]"
const LABEL = "m-0 text-[13px] leading-5 font-normal text-[var(--hui-color-foreground-base-secondary)]"
const BAR_BUTTON =
  "text-[var(--bar-ink)] no-underline hover:bg-[var(--bar-hover)] hover:no-underline hover:text-[var(--bar-ink)] focus-visible:[outline-color:var(--bar-ink)]"

const moneyFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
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
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

function money(value: number) {
  return moneyFormat.format(value)
}

function cents(value: number) {
  return Math.round(value * 100) / 100
}

function parseDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number)
  return new Date(year, month - 1, day)
}

function shortDate(iso: string) {
  const date = parseDate(iso)
  return `${date.getDate()} ${MONTHS[date.getMonth()].slice(0, 3)}`
}

function longDate(iso: string, weekday = false) {
  const date = parseDate(iso)
  return `${weekday ? `${WEEKDAYS[date.getDay()]} ` : ""}${date.getDate()} ${MONTHS[date.getMonth()]}`
}

function initials(name: string) {
  const parts = name.split(" ")
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase()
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

/** The card network from the first digits. */
function brandFor(number: string) {
  if (/^4/.test(number)) return "Visa"
  if (/^(5[1-5]|2[2-7])/.test(number)) return "Mastercard"
  if (/^3[47]/.test(number)) return "Amex"
  return "Card"
}

function passesLuhn(number: string) {
  let sum = 0
  let double = false
  for (let index = number.length - 1; index >= 0; index--) {
    let digit = Number(number[index])
    if (double) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
    double = !double
  }
  return sum % 10 === 0
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/* -------------------------------------------------------------------------------------------------
 * The statement sheet, shared by the billing blocks
 * -----------------------------------------------------------------------------------------------*/

interface SheetLine {
  key: string
  label: string
  detail?: string
  quantity?: number
  unitPrice?: number
  amount: number
  /** Marks the line as a forecast that may still change. */
  estimate?: boolean
  /** Seats this line pays for, by index, so the seat map can light them. */
  seats?: number[]
  /** A line that is new since the page opened. */
  fresh?: boolean
}

function SheetLines({
  lines,
  taxLabel,
  taxRate,
  totalLabel,
  onHighlight,
}: {
  lines: SheetLine[]
  taxLabel: string
  taxRate: number
  totalLabel: string
  onHighlight?: (seats: number[] | null) => void
}) {
  const subtotal = cents(lines.reduce((sum, line) => sum + line.amount, 0))
  const tax = cents(subtotal * taxRate)
  const total = cents(subtotal + tax)
  return (
    <table className="w-full border-collapse text-[13px] leading-5">
      <caption className="sr-only">Lines on the invoice</caption>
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
        {lines.map((line) => (
          <tr
            key={line.key}
            onMouseEnter={() => line.seats && onHighlight?.(line.seats)}
            onMouseLeave={() => onHighlight?.(null)}
            className={cn(
              "border-t-[0.5px] border-[var(--rule)] align-top motion-safe:transition-colors",
              line.fresh && "motion-safe:animate-in motion-safe:fade-in-0",
              line.seats && "hover:bg-[var(--wash)]"
            )}
          >
            <td className="py-2.5 pe-2">
              <span className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-[var(--hui-color-foreground-base-primary)]">{line.label}</span>
                {line.estimate ? (
                  <span className="text-[13px] leading-[18px] text-[var(--caution)]">Estimate</span>
                ) : null}
                {line.fresh ? (
                  <span className="text-[13px] leading-4 text-[var(--hui-color-foreground-accent-primary)]">
                    Not saved yet
                  </span>
                ) : null}
              </span>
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
            <td className="py-2.5 ps-4 text-right tabular-nums text-[var(--hui-color-foreground-base-primary)]">
              {money(line.amount)}
            </td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr className="border-t-[0.5px] border-[var(--rule)]">
          <th
            scope="row"
            colSpan={3}
            className="pt-3 text-right font-normal text-[var(--hui-color-foreground-base-secondary)] max-sm:hidden"
          >
            Subtotal
          </th>
          <th
            scope="row"
            className="pt-3 text-left font-normal text-[var(--hui-color-foreground-base-secondary)] sm:hidden"
          >
            Subtotal
          </th>
          <td className="pt-3 ps-4 text-right tabular-nums">{money(subtotal)}</td>
        </tr>
        <tr>
          <th
            scope="row"
            colSpan={3}
            className="pt-1 text-right font-normal text-[var(--hui-color-foreground-base-secondary)] max-sm:hidden"
          >
            {taxLabel} {Math.round(taxRate * 100)}%
          </th>
          <th
            scope="row"
            className="pt-1 text-left font-normal text-[var(--hui-color-foreground-base-secondary)] sm:hidden"
          >
            {taxLabel} {Math.round(taxRate * 100)}%
          </th>
          <td className="pt-1 ps-4 text-right tabular-nums">{money(tax)}</td>
        </tr>
        <tr>
          <th scope="row" colSpan={3} className="pt-3 text-right text-[14px] font-medium max-sm:hidden">
            {totalLabel}
          </th>
          <th scope="row" className="pt-3 text-left text-[14px] font-medium sm:hidden">
            {totalLabel}
          </th>
          <td className="pt-3 ps-4 text-right text-[15px] font-medium tabular-nums">{money(total)}</td>
        </tr>
      </tfoot>
    </table>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Pieces
 * -----------------------------------------------------------------------------------------------*/

/** The card on file, drawn as the card. */
function CardFace({ card }: { card: BillingCard }) {
  return (
    <div
      aria-hidden="true"
      className="relative flex aspect-[1.586] isolate w-[160px] max-w-full shrink-0 flex-col justify-between overflow-hidden rounded-[12px] bg-linear-to-br from-[#182f96] via-[#1c55e9] to-[#82aeff] p-3.5 text-white shadow-[0_0_0_0.5px_rgb(0_0_0/0.2),0_10px_24px_-14px_rgb(0_0_0/0.5)] dark:shadow-[inset_0_0_0_0.5px_rgb(255_255_255/0.14)]"
    >
      <svg
        className="absolute inset-0 -z-10 size-full"
        viewBox="0 0 160 101"
        fill="none"
        stroke="currentColor"
        strokeWidth=".4"
        strokeOpacity=".35"
      >
        {Array.from({ length: 31 }, (_, index) => (
          <path
            key={index}
            d={`M${-120 + index * 6} 110 Q${index * 7} ${42 - index} 170 ${24 + 2.8 * index}`}
          />
        ))}
      </svg>
      <div className="flex items-start justify-between">
        <svg viewBox="0 0 26 20" className="h-[18px] w-6" fill="none">
          <rect
            x=".5"
            y=".5"
            width="25"
            height="19"
            rx="4"
            fill="rgb(255 255 255 / 0.14)"
            stroke="rgb(255 255 255 / 0.28)"
          />
          <path d="M.5 7h7m11 0h7M.5 13h7m11 0h7M7.5 .5v19m11-19v19" stroke="rgb(255 255 255 / 0.28)" />
        </svg>
        <span className="text-[15px] leading-4 font-semibold tracking-[-0.015em]">{card.brand}</span>
      </div>
      <div>
        <p className="m-0 font-mono text-[14px] leading-5 tracking-[0.06em] tabular-nums">•••• {card.last4}</p>
      </div>
    </div>
  )
}

function InlineDetail({
  label,
  description,
  value: initialValue,
  multiline = false,
  validate,
  onSave,
}: {
  label: string
  description?: string
  value: string
  multiline?: boolean
  validate: (value: string) => string | null
  onSave?: (value: string) => void
}) {
  const id = React.useId()
  const [value, setValue] = React.useState(initialValue)
  const [draft, setDraft] = React.useState(initialValue)
  const [editing, setEditing] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [saved, setSaved] = React.useState(false)
  const editRef = React.useRef<HTMLButtonElement>(null)
  const fieldRef = React.useRef<HTMLInputElement & HTMLTextAreaElement>(null)

  React.useEffect(() => {
    if (editing) fieldRef.current?.focus()
  }, [editing])

  const finish = (nextValue?: string) => {
    if (nextValue !== undefined) {
      setValue(nextValue)
      setSaved(true)
      onSave?.(nextValue)
    }
    setEditing(false)
    setError(null)
    requestAnimationFrame(() => editRef.current?.focus())
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const problem = validate(draft)
    if (problem) {
      setError(problem)
      fieldRef.current?.focus()
      return
    }
    finish(draft.trim())
  }

  return (
    <div className="border-t-[0.5px] border-[var(--rule)] py-4">
      <div className="flex items-baseline justify-between gap-3">
        <h4
          id={`${id}-title`}
          data-slot="detail-title"
          className="m-0 text-[13px] leading-5 font-normal text-[var(--hui-color-foreground-base-secondary)]"
        >
          {label}
        </h4>
        {!editing ? (
          <Button
            ref={editRef}
            variant="ghost"
            size="sm"
            className="-me-2.5 h-7 min-h-7 text-[var(--hui-color-foreground-base-secondary)] hover:text-[var(--hui-color-foreground-base-primary)]"
            aria-label={`Edit ${label.toLowerCase()}`}
            onClick={() => {
              setDraft(value)
              setSaved(false)
              setEditing(true)
            }}
          >
            Edit
          </Button>
        ) : null}
      </div>
      {editing ? (
        <form onSubmit={submit} noValidate className="mt-2 flex flex-col gap-3">
          <Field invalid={!!error} name={`${id}-field`}>
            <FieldLabel className="sr-only">{label}</FieldLabel>
            {multiline ? (
              <Textarea
                ref={fieldRef}
                rows={4}
                value={draft}
                aria-invalid={!!error}
                onChange={(event) => {
                  setDraft(event.target.value)
                  if (error) setError(null)
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape") finish()
                }}
              />
            ) : (
              <Input
                ref={fieldRef}
                type="email"
                value={draft}
                autoComplete="email"
                aria-invalid={!!error}
                onChange={(event) => {
                  setDraft(event.target.value)
                  if (error) setError(null)
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape") finish()
                }}
              />
            )}
            <FieldError>{error}</FieldError>
          </Field>
          <div className="flex gap-2">
            <Button type="submit" size="sm">
              Save
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => finish()}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <>
          <p className="m-0 mt-1 text-[14px] leading-[22px] whitespace-pre-line [overflow-wrap:anywhere]">
            {value}
          </p>
          <p aria-live="polite" className={cn("m-0", SECONDARY)}>
            {saved ? "Saved. The next invoice uses this." : description}
          </p>
        </>
      )}
    </div>
  )
}

interface CardErrors {
  name?: string
  number?: string
  expiry?: string
  cvc?: string
}

function UpdateCardDialog({
  open,
  onOpenChange,
  currentName,
  today,
  onSave,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentName: string
  today: string
  onSave: (card: BillingCard) => Promise<void>
}) {
  const [name, setName] = React.useState(currentName)
  const [number, setNumber] = React.useState("")
  const [expiry, setExpiry] = React.useState("")
  const [cvc, setCvc] = React.useState("")
  const [errors, setErrors] = React.useState<CardErrors>({})
  const [saving, setSaving] = React.useState(false)
  const [saveError, setSaveError] = React.useState(false)
  const uid = React.useId()

  const digits = number.replace(/\D/g, "")
  const brand = brandFor(digits)

  const check = (): CardErrors => {
    const next: CardErrors = {}
    if (!name.trim()) next.name = "Enter the name on the card."
    if (digits.length < 13 || digits.length > 19) next.number = "Enter the full card number."
    else if (!passesLuhn(digits)) next.number = "This number has a typo. Check the digits."
    const match = /^(\d{2})\s*\/\s*(\d{2})$/.exec(expiry.trim())
    if (!match) next.expiry = "Use MM/YY, such as 08/29."
    else {
      const month = Number(match[1])
      const year = 2000 + Number(match[2])
      const [nowYear, nowMonth] = today.split("-").map(Number)
      if (month < 1 || month > 12) next.expiry = "The month is 01 to 12."
      else if (year < nowYear || (year === nowYear && month < nowMonth)) next.expiry = "This card has expired."
    }
    const cvcLength = brand === "Amex" ? 4 : 3
    if (!new RegExp(`^\\d{${cvcLength}}$`).test(cvc)) next.cvc = `Enter the ${cvcLength} digits on the back.`
    return next
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const found = check()
    setErrors(found)
    const firstError = (["name", "number", "expiry", "cvc"] as const).find((key) => found[key])
    if (firstError) {
      document.getElementById(`${uid}-${firstError}`)?.focus()
      return
    }
    setSaving(true)
    setSaveError(false)
    try {
      await onSave({ brand, last4: digits.slice(-4), expiry: expiry.replace(/\s/g, ""), name: name.trim() })
    } catch {
      setSaveError(true)
    } finally {
      setSaving(false)
    }
  }

  const clear = (key: keyof CardErrors) => setErrors((current) => ({ ...current, [key]: undefined }))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPopup className="w-[440px]">
        <form onSubmit={submit} noValidate>
          <DialogHeader>
            <DialogTitle>Replace card</DialogTitle>
            <DialogDescription>
              The new card pays from the next charge. Nothing is charged now.
            </DialogDescription>
          </DialogHeader>
          <DialogBody className="flex flex-col gap-4">
            <Field invalid={!!errors.name}>
              <FieldLabel htmlFor={`${uid}-name`}>Name on card</FieldLabel>
              <Input
                id={`${uid}-name`}
                autoComplete="cc-name"
                value={name}
                aria-invalid={!!errors.name}
                onChange={(event) => {
                  setName(event.target.value)
                  clear("name")
                }}
              />
              <FieldError>{errors.name}</FieldError>
            </Field>
            <Field invalid={!!errors.number}>
              <FieldLabel htmlFor={`${uid}-number`}>Card number</FieldLabel>
              <Input
                id={`${uid}-number`}
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="1234 1234 1234 1234"
                value={number}
                aria-invalid={!!errors.number}
                onChange={(event) => {
                  const raw = event.target.value.replace(/\D/g, "").slice(0, 19)
                  setNumber(raw.replace(/(\d{4})(?=\d)/g, "$1 "))
                  clear("number")
                }}
              />
              <FieldError>{errors.number}</FieldError>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field invalid={!!errors.expiry}>
                <FieldLabel htmlFor={`${uid}-expiry`}>Expiry</FieldLabel>
                <Input
                  id={`${uid}-expiry`}
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  placeholder="MM/YY"
                  value={expiry}
                  aria-invalid={!!errors.expiry}
                  onChange={(event) => {
                    const raw = event.target.value.replace(/\D/g, "").slice(0, 4)
                    setExpiry(raw.length > 2 ? `${raw.slice(0, 2)}/${raw.slice(2)}` : raw)
                    clear("expiry")
                  }}
                />
                <FieldError>{errors.expiry}</FieldError>
              </Field>
              <Field invalid={!!errors.cvc}>
                <FieldLabel htmlFor={`${uid}-cvc`}>Security code</FieldLabel>
                <Input
                  id={`${uid}-cvc`}
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  placeholder={brand === "Amex" ? "4 digits" : "3 digits"}
                  value={cvc}
                  aria-invalid={!!errors.cvc}
                  onChange={(event) => {
                    setCvc(event.target.value.replace(/\D/g, "").slice(0, 4))
                    clear("cvc")
                  }}
                />
                <FieldError>{errors.cvc}</FieldError>
              </Field>
            </div>
            {saveError && (
              <p role="alert" className="text-sm text-[var(--hui-color-foreground-danger-primary)]">
                We couldn’t save this card. Check your details and try again.
              </p>
            )}
            <p className={cn("m-0", SECONDARY)}>
              {digits.length >= 2 && brand !== "Card"
                ? `${brand} card.`
                : "Visa, Mastercard and Amex are accepted."}
            </p>
          </DialogBody>
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="ghost" />}>Cancel</DialogClose>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving" : "Save card"}
            </Button>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  )
}

/* -------------------------------------------------------------------------------------------------
 * The block
 * -----------------------------------------------------------------------------------------------*/

interface BillingOverviewProps {
  workspace?: string
  plan?: BillingPlan
  /** Seats paid for. */
  seats?: number
  /** Members and open invites, in seat order. Each holds one seat. */
  holders?: SeatHolder[]
  /** Seats added this period, charged for the days left on the next invoice. */
  seatChanges?: SeatChange[]
  /** Usage charges on the next invoice. */
  usage?: UsageCharge[]
  /** First and last day of this billing period, ISO. */
  period?: { start: string; end: string }
  /** Today, ISO. Seats added today are charged from today. */
  today?: string
  taxRate?: number
  taxLabel?: string
  card?: BillingCard
  billingEmail?: string
  billingAddress?: string
  /** A charge that failed and still needs paying. */
  outstanding?: OutstandingCharge | null
  /** Called when seats are added or removed. Resolve when saved. */
  onSeatsChange?: (seats: number) => void | Promise<void>
  /** Called with the new card. Resolve when saved. */
  onUpdateCard?: (card: BillingCard) => void | Promise<void>
  /** Called to retry the failed charge. Resolve when paid, reject if declined again. */
  onRetry?: (charge: OutstandingCharge) => void | Promise<void>
  onChangeBillingDetails?: (details: { email: string; address: string }) => void
  /** Where "Change plan" goes. */
  changePlanHref?: string
  navigation?: PageNavigation
  className?: string
}

function BillingOverview({
  workspace = "Harrow Legal",
  plan = { name: "Team", seatPrice: 15, cycle: "monthly" },
  seats: initialSeats = 14,
  holders = EXAMPLE_HOLDERS,
  seatChanges = [{ count: 2, date: "2026-12-03" }],
  usage = EXAMPLE_USAGE,
  period = { start: "2026-12-01", end: "2026-12-31" },
  today = "2026-12-07",
  taxRate = 0.2,
  taxLabel = "VAT",
  card: initialCard = { brand: "Visa", last4: "4242", expiry: "08/28", name: "Harrow Legal Ltd" },
  billingEmail = "billing@harrow.co",
  billingAddress = "Harrow Legal Ltd\n14 Fenwick Street\nLondon EC2A 4LS\nUnited Kingdom\nVAT GB 318 4467 21",
  outstanding: initialOutstanding = {
    number: "INV-2026-0012",
    date: "2026-12-01",
    amount: 242.4,
    reason: "The bank declined it without a reason",
    retryOn: "2026-12-09",
  },
  onSeatsChange,
  onUpdateCard,
  onRetry,
  onChangeBillingDetails,
  changePlanHref,
  navigation,
  className,
}: BillingOverviewProps) {
  const titleId = React.useId()
  const invoiceId = React.useId()
  const seatsId = React.useId()
  const cardId = React.useId()
  const detailsId = React.useId()
  const [seats, setSeats] = React.useState(initialSeats)
  const [draftSeats, setDraftSeats] = React.useState(initialSeats)
  const [addedToday, setAddedToday] = React.useState(0)
  const [seatError, setSeatError] = React.useState(false)
  const [savingSeats, setSavingSeats] = React.useState(false)
  const [card, setCard] = React.useState(initialCard)
  const [cardOpen, setCardOpen] = React.useState(false)
  const [outstanding, setOutstanding] = React.useState(initialOutstanding)
  const [retry, setRetry] = React.useState<"idle" | "working" | "failed">("idle")
  const [highlight, setHighlight] = React.useState<number[] | null>(null)
  const [notice, setNotice] = React.useState("")
  const details = React.useRef({ email: billingEmail, address: billingAddress })

  const inUse = holders.length
  const pending = draftSeats - seats
  const periodStart = parseDate(period.start)
  const periodEnd = parseDate(period.end)
  const periodDays = Math.round((periodEnd.getTime() - periodStart.getTime()) / 86400000) + 1
  const daysLeft = (iso: string) => Math.round((periodEnd.getTime() - parseDate(iso).getTime()) / 86400000) + 1
  const next = new Date(periodEnd)
  next.setDate(next.getDate() + 1)
  const nextIso = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-${String(next.getDate()).padStart(2, "0")}`
  const nextEnd = new Date(next.getFullYear(), next.getMonth() + 1, 0)
  const nextMonth = MONTHS[next.getMonth()]
  const seatsNext = Math.max(draftSeats, inUse)

  // The seat map: who sits where, which seats came this period, and which are about to.
  const changeSeats: { change: SeatChange; indexes: number[] }[] = []
  {
    let end = seats - addedToday
    for (const change of [...seatChanges].reverse()) {
      changeSeats.unshift({
        change,
        indexes: Array.from({ length: change.count }, (_, index) => end - change.count + index),
      })
      end -= change.count
    }
  }

  const lines: SheetLine[] = [
    {
      key: "plan",
      label: `${plan.name} plan, ${plan.cycle}`,
      detail: `1–${nextEnd.getDate()} ${nextMonth.slice(0, 3)} ${next.getFullYear()}`,
      quantity: seatsNext,
      unitPrice: plan.seatPrice,
      amount: cents(seatsNext * plan.seatPrice),
      seats: Array.from({ length: seatsNext }, (_, index) => index),
    },
    ...changeSeats.map(({ change, indexes }) => {
      const days = daysLeft(change.date)
      const unit = cents((plan.seatPrice * days) / periodDays)
      return {
        key: `change-${change.date}`,
        label: `${change.count === 1 ? "Seat" : "Seats"} added ${shortDate(change.date)}`,
        detail: `${days} of ${periodDays} days in ${MONTHS[periodStart.getMonth()]}`,
        quantity: change.count,
        unitPrice: unit,
        amount: cents(unit * change.count),
        seats: indexes,
      }
    }),
    ...(addedToday > 0 || pending > 0
      ? [
          (() => {
            const count = addedToday + Math.max(0, pending)
            const days = daysLeft(today)
            const unit = cents((plan.seatPrice * days) / periodDays)
            return {
              key: "today",
              label: `${count === 1 ? "Seat" : "Seats"} added ${shortDate(today)}`,
              detail: `${days} of ${periodDays} days in ${MONTHS[periodStart.getMonth()]}`,
              quantity: count,
              unitPrice: unit,
              amount: cents(unit * count),
              fresh: pending > 0,
              seats: Array.from({ length: count }, (_, index) => seats - addedToday + index),
            }
          })(),
        ]
      : []),
    ...usage.map((item) => ({
      key: `usage-${item.label}`,
      label: item.label,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      amount: cents(item.quantity * item.unitPrice),
      estimate: item.estimate,
    })),
  ]
  const subtotal = cents(lines.reduce((sum, line) => sum + line.amount, 0))
  const total = cents(subtotal + cents(subtotal * taxRate))
  const pendingLine = lines.find((line) => line.key === "today")
  const pendingCost =
    pending > 0 && pendingLine?.unitPrice ? cents(pendingLine.unitPrice * pending * (1 + taxRate)) : 0

  const saveSeats = async () => {
    setSeatError(false)
    setSavingSeats(true)
    try {
      await onSeatsChange?.(draftSeats)
      const added = draftSeats - seats
      setSeats(draftSeats)
      if (added > 0) setAddedToday((value) => value + added)
      setNotice(
        added > 0
          ? `Added ${added} ${added === 1 ? "seat" : "seats"}. Invite people from Members.`
          : `${-added} ${added === -1 ? "seat" : "seats"} removed from 1 ${nextMonth}.`
      )
    } catch {
      setSeatError(true)
    } finally {
      setSavingSeats(false)
    }
  }

  const retryCharge = async () => {
    if (!outstanding) return
    setRetry("working")
    try {
      await (onRetry ? onRetry(outstanding) : new Promise((resolve) => setTimeout(resolve, 900)))
      setNotice(`Paid ${money(outstanding.amount)} with ${card.brand} ending ${card.last4}.`)
      setOutstanding(null)
      setRetry("idle")
    } catch {
      setRetry("failed")
    }
  }

  // The seat map lists every seat, held or free, plus the ones about to be added.
  const slots = Math.max(seats, draftSeats)
  const seatItems = Array.from({ length: slots }, (_, index) => {
    const holder = holders[index]
    if (index >= seats) return { kind: "adding" as const, index }
    if (!holder) return { kind: "free" as const, index }
    if (holder.invited) return { kind: "held" as const, index, holder }
    return { kind: "member" as const, index, holder }
  })
  const removing = pending < 0 ? -pending : 0
  const memberCount = holders.filter((holder) => !holder.invited).length
  const heldCount = holders.length - memberCount
  const freeCount = Math.max(0, seats - holders.length)

  return (
    <section aria-labelledby={titleId} className={cn(TOKENS, PAGE, className)}>
      <WorkspaceBar navigation={navigation} />
      <MotionConfig reducedMotion="user">
        <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
          <div className="flex min-w-0 flex-1 basis-64 flex-col gap-1">
            <h2 id={titleId} data-slot="page-title" className={PAGE_TITLE}>
              Billing
            </h2>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[var(--hui-color-foreground-base-secondary)]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--ink-blue)]">
                <PlanMark tier={plan.name === "Team" ? 2 : plan.seatPrice > 0 ? 3 : 1} className="size-5" />
                {plan.name}
              </span>
              <span>
                · {workspace} · {money(plan.seatPrice)} per seat, billed {plan.cycle}
              </span>
            </div>
          </div>
          {changePlanHref && (
            <Button variant="outline" render={<a href={changePlanHref} />} className="max-sm:px-3">
              Change plan <ArrowRight aria-hidden="true" />
            </Button>
          )}
        </header>

        {/* A failed charge comes first: it is the one thing to do here. */}
        <AnimatePresence initial={false}>
          {outstanding ? (
            <motion.div
              key="outstanding"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-[14px] border border-amber-500/25 bg-[#fff8eb] px-4 py-3.5 dark:bg-[#332618]">
                <TriangleAlert aria-hidden="true" className="size-4 shrink-0 text-[var(--caution)]" />
                <p className="m-0 min-w-0 flex-1 basis-72 text-[14px] leading-5">
                  <span className="font-medium">
                    {money(outstanding.amount)} payment failed on {longDate(outstanding.date)}.
                  </span>{" "}
                  <span className="text-[var(--hui-color-foreground-base-secondary)]">
                    {retry === "failed"
                      ? "Declined again. Try another card."
                      : `${outstanding.reason}. Next attempt on ${longDate(outstanding.retryOn, true)}.`}
                  </span>
                </p>
                <div className="flex max-w-full flex-wrap gap-1.5">
                  {retry === "failed" && (
                    <Button variant="ghost" size="sm" onClick={() => setCardOpen(true)}>
                      Use another card
                    </Button>
                  )}
                  <Button variant="outline" size="sm" disabled={retry === "working"} onClick={retryCharge}>
                    {retry === "working" ? (
                      <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />
                    ) : null}
                    {retry === "working" ? "Charging" : `Pay ${money(outstanding.amount)} now`}
                  </Button>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-start">
          {/* The next charge, drawn as the statement it will become. */}
          <section aria-labelledby={invoiceId} className={cn(PANEL, "overflow-hidden")}>
            <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 px-4 py-4 sm:px-6 sm:py-5">
              <div>
                <h3 id={invoiceId} data-slot="section-title" className={LABEL}>
                  Next charge
                </h3>
                <p
                  aria-live="polite"
                  className="m-0 mt-0.5 text-[36px] leading-[42px] font-semibold tracking-tight"
                >
                  <Money value={total} />
                </p>
              </div>
              <p
                className={cn(SECONDARY, "flex items-center gap-2 rounded-[9px] bg-[var(--neutral)] px-3 py-2")}
              >
                <CalendarDays aria-hidden="true" className="size-4" />
                {longDate(nextIso, true)}
              </p>
            </div>
            <div className="border-t border-[var(--line)] bg-[var(--stage)] p-2 sm:p-6 lg:p-7">
              <BillingPaper className="px-4 py-5 sm:px-7 sm:py-7">
                <BillingPaperHeader>
                  <p className="m-0 text-right text-[13px] leading-4 text-[var(--hui-color-foreground-base-secondary)]">
                    Draft until {shortDate(nextIso)}
                  </p>
                </BillingPaperHeader>
                <div className="mt-6 grid gap-x-8 gap-y-4 text-[13px] leading-[18px] sm:grid-cols-2">
                  <div className="min-w-0">
                    <p className="m-0 text-[var(--hui-color-foreground-base-secondary)]">Billed to</p>
                    <p className="m-0 mt-0.5 whitespace-pre-line">
                      {billingAddress.split("\n").slice(0, 3).join("\n")}
                    </p>
                  </div>
                  <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 sm:justify-self-end">
                    <dt className="text-[var(--hui-color-foreground-base-secondary)]">Invoice</dt>
                    <dd className="m-0 tabular-nums">INV-{next.getFullYear()}-0001</dd>
                    <dt className="text-[var(--hui-color-foreground-base-secondary)]">Date</dt>
                    <dd className="m-0 tabular-nums">
                      {longDate(nextIso)} {next.getFullYear()}
                    </dd>
                    <dt className="text-[var(--hui-color-foreground-base-secondary)]">Pays with</dt>
                    <dd className="m-0 tabular-nums">
                      {card.brand} •••• {card.last4}
                    </dd>
                  </dl>
                </div>
                <div className="mt-6">
                  <SheetLines
                    lines={lines}
                    taxLabel={taxLabel}
                    taxRate={taxRate}
                    totalLabel={`Due ${shortDate(nextIso)}`}
                    onHighlight={setHighlight}
                  />
                </div>
              </BillingPaper>
            </div>
          </section>

          <div className="flex min-w-0 flex-col gap-5">
            {/* Seats: who holds each one, and what adding more costs. */}
            <section aria-labelledby={seatsId} className={cn(PANEL, "p-4 sm:p-5")}>
              <h3 id={seatsId} data-slot="section-title" className={LABEL}>
                Seats
              </h3>
              <p className="m-0 mt-1 text-[17px] leading-6 font-medium tracking-[-0.014em]">
                {inUse} of {seats} in use
                {pending > 0 ? (
                  <span className="text-[var(--hui-color-foreground-accent-primary)]"> · {pending} to add</span>
                ) : null}
                {pending < 0 ? <span className="text-[var(--caution)]"> · {-pending} to remove</span> : null}
              </p>

              <ul
                aria-label="Seats"
                className="m-0 mt-4 grid list-none grid-cols-[repeat(auto-fill,minmax(32px,1fr))] gap-2 p-0"
              >
                {seatItems.map((item) => {
                  const dim = highlight !== null && !highlight.includes(item.index)
                  const leaving = removing > 0 && item.index >= draftSeats && item.kind === "free"
                  const base = "relative flex size-8 shrink-0 items-center justify-center rounded-full"
                  return (
                    <motion.li
                      key={item.index}
                      layout="position"
                      initial={item.kind === "adding" ? { scale: 0.6, opacity: 0 } : false}
                      animate={{ scale: 1, opacity: dim ? 0.25 : 1 }}
                      transition={{ duration: 0.2 }}
                      className="flex justify-center"
                      aria-label={
                        item.kind === "member"
                          ? `${item.holder.name}, ${item.holder.role ?? "member"}`
                          : item.kind === "held"
                            ? `Held for ${item.holder.name}`
                            : item.kind === "adding"
                              ? "Seat to add"
                              : leaving
                                ? "Free seat, to remove"
                                : "Free seat"
                      }
                    >
                      {item.kind === "member" ? (
                        <Avatar
                          shape="full"
                          variant="soft"
                          color={item.holder.color ?? "neutral"}
                          className={base}
                          title={item.holder.name}
                        >
                          <AvatarFallback className="text-[11px]">{initials(item.holder.name)}</AvatarFallback>
                          <BlockPortrait name={item.holder.name} />
                        </Avatar>
                      ) : item.kind === "held" ? (
                        <span
                          title={`Held for ${item.holder.name}`}
                          className={cn(
                            base,
                            "border border-dashed border-[var(--hui-color-foreground-base-secondary)] text-[var(--hui-color-foreground-base-secondary)]"
                          )}
                        >
                          <Mail aria-hidden="true" className="size-3.5" />
                        </span>
                      ) : item.kind === "adding" ? (
                        <span
                          className={cn(
                            base,
                            "bg-[var(--hui-color-background-accent-primary)] text-[var(--hui-color-foreground-accent-primary)]"
                          )}
                        >
                          <Plus aria-hidden="true" className="size-3.5" />
                        </span>
                      ) : (
                        <span
                          className={cn(
                            base,
                            "border border-dashed",
                            leaving
                              ? "border-[var(--caution)] text-[var(--caution)]"
                              : "border-[var(--hui-color-border-base-tertiary)]"
                          )}
                        >
                          {leaving ? <X aria-hidden="true" className="size-3.5" /> : null}
                        </span>
                      )}
                    </motion.li>
                  )
                })}
              </ul>

              <p className={cn("m-0 mt-3", SECONDARY)}>
                {memberCount} people{heldCount ? `, ${heldCount} held for an invite` : ""}, {freeCount} free.
                {freeCount ? " New members take a free seat first." : ""}
              </p>

              <div className="mt-5 flex flex-col gap-2">
                <Field name="seats" className="w-[9.5rem]">
                  <FieldLabel className="text-[13px] font-medium">Seats paid for</FieldLabel>
                  <NumberField
                    disabled={savingSeats}
                    value={draftSeats}
                    min={inUse}
                    max={500}
                    onValueChange={(value) => {
                      setSeatError(false)
                      setDraftSeats(value ?? seats)
                    }}
                    className="w-full"
                  >
                    <NumberFieldGroup className="w-full">
                      <NumberFieldDecrement aria-label="Remove a seat" />
                      <NumberFieldInput />
                      <NumberFieldIncrement aria-label="Add a seat" />
                    </NumberFieldGroup>
                  </NumberField>
                </Field>
                <p className={cn("m-0", SECONDARY)} aria-live="polite">
                  {pending > 0
                    ? `${money(pendingCost)} with ${taxLabel} for the rest of ${MONTHS[periodStart.getMonth()]}, on the ${shortDate(nextIso)} invoice.`
                    : pending < 0
                      ? `Fewer seats from 1 ${nextMonth}. ${MONTHS[periodStart.getMonth()]} isn’t refunded.`
                      : draftSeats === inUse
                        ? `${inUse} are in use, so ${inUse} is the fewest.`
                        : `${money(plan.seatPrice)} a seat a month, charged for the days left.`}
                </p>
              </div>
            </section>

            {/* The card on file. */}
            <section aria-labelledby={cardId} className={cn(PANEL, "p-4 sm:p-5")}>
              <h3 id={cardId} data-slot="section-title" className={LABEL}>
                Card on file
              </h3>
              <div className="mt-3 flex flex-wrap items-center gap-4">
                <CardFace card={card} />
                <div className="min-w-0">
                  <p className="m-0 text-[14px] leading-5 font-medium">
                    {card.brand} ending {card.last4}
                  </p>
                  <p className={cn("m-0", SECONDARY)}>
                    Expires {MONTHS[Number(card.expiry.slice(0, 2)) - 1] ?? ""} 20{card.expiry.slice(3)}
                  </p>
                  {outstanding ? (
                    <p className="m-0 text-[13px] leading-5 text-[var(--caution)]">
                      Declined {shortDate(outstanding.date)}
                    </p>
                  ) : null}
                  <Button variant="outline" size="sm" className="mt-3" onClick={() => setCardOpen(true)}>
                    Replace card
                  </Button>
                </div>
              </div>
            </section>

            <section aria-labelledby={detailsId} className={cn(PANEL, "px-4 sm:px-5")}>
              <h3 id={detailsId} className="sr-only">
                Billing details
              </h3>
              <InlineDetail
                label="Billing email"
                value={billingEmail}
                validate={(value) =>
                  EMAIL.test(value.trim()) ? null : "Enter an email address, such as billing@harrow.co."
                }
                onSave={(value) => {
                  details.current.email = value
                  onChangeBillingDetails?.({ ...details.current })
                }}
              />
              <InlineDetail
                label="Billing address"
                value={billingAddress}
                multiline
                validate={(value) =>
                  value.trim().split("\n").length >= 2 ? null : "Enter the full address, one line per row."
                }
                onSave={(value) => {
                  details.current.address = value
                  onChangeBillingDetails?.({ ...details.current })
                }}
              />
            </section>
          </div>
        </div>

        <p role="status" className="sr-only">
          {notice}
        </p>

        {/* A seat change waits here until it is confirmed; then the bar says what happened. */}
        <div className="pointer-events-none sticky bottom-4 z-20 mt-8 flex justify-center sm:bottom-6">
          {pending !== 0 ? (
            <div
              role="group"
              aria-label="Unsaved seat change"
              className="pointer-events-auto flex max-w-full flex-wrap items-center gap-1 rounded-[14px] bg-[var(--bar)] p-1 ps-4 text-[var(--bar-ink)] shadow-[var(--float)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2"
            >
              <span className="min-w-0 py-1.5 pe-2 text-[13px] leading-5 tabular-nums">
                {pending > 0
                  ? `Add ${pending} ${pending === 1 ? "seat" : "seats"}`
                  : `Remove ${-pending} ${pending === -1 ? "seat" : "seats"}`}
                <span className="text-[var(--bar-dim)]">
                  {pending > 0
                    ? ` · ${money(pendingCost)} with ${taxLabel}`
                    : ` · from 1 ${nextMonth.slice(0, 3)}`}
                </span>
              </span>
              {seatError && (
                <span role="alert" className="basis-full py-1 text-[13px]">
                  Seat change failed. Your draft is ready to retry.
                </span>
              )}
              <Button
                variant="link"
                size="sm"
                disabled={savingSeats}
                className={BAR_BUTTON}
                onClick={() => setDraftSeats(seats)}
              >
                Discard
              </Button>
              <Button
                size="sm"
                disabled={savingSeats}
                onClick={saveSeats}
                className="bg-[var(--bar-ink)] text-[var(--bar)] [--button-fill:var(--bar-ink)] [--button-hover:rgb(255_255_255/0.86)]"
              >
                {savingSeats ? (
                  <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />
                ) : (
                  <Check aria-hidden="true" />
                )}
                {pending > 0 ? "Add seats" : "Remove seats"}
              </Button>
            </div>
          ) : notice ? (
            <div className="pointer-events-auto flex max-w-full items-center gap-1 rounded-[14px] bg-[var(--bar)] p-1 ps-4 text-[var(--bar-ink)] shadow-[var(--float)] motion-safe:animate-in motion-safe:fade-in-0">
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

        <UpdateCardDialog
          key={cardOpen ? "open" : "closed"}
          open={cardOpen}
          onOpenChange={setCardOpen}
          currentName={card.name}
          today={today}
          onSave={async (nextCard) => {
            await onUpdateCard?.(nextCard)
            setCard(nextCard)
            setCardOpen(false)
            setRetry("idle")
            setNotice(`${nextCard.brand} ending ${nextCard.last4} pays from now on.`)
          }}
        />
      </MotionConfig>
    </section>
  )
}

export { BillingOverview }
export type {
  BillingCard,
  BillingOverviewProps,
  BillingPlan,
  OutstandingCharge,
  SeatChange,
  SeatHolder,
  UsageCharge,
}
