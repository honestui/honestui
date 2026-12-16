"use client"

import * as React from "react"

import { Check, Copy, ReceiptText } from "honestui/icons"

import { cn } from "@/lib/utils"
import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingAction } from "@/registry/default/marketing/foundation/types"
import { Field, FieldDescription, FieldLabel } from "@/registry/default/ui/field"
import { Input } from "@/registry/default/ui/input"
import { Slider } from "@/registry/default/ui/slider"

interface UsageTier {
  /** The last unit this rate applies to. */
  upTo: number
  /** Price for each thousand units in this tier. Zero means included. */
  perThousand: number
}

interface PricingUsageProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** What you count, in the plural. */
  unit?: string
  /** A sentence that says exactly what counts as one. */
  unitDefinition?: string
  /** What is counted, what is not, and when it is charged. */
  assumptions?: { label: string; text: string }[]
  base?: { label: string; price: number }
  tiers?: UsageTier[]
  min?: number
  /** Above this, the estimate gives way to a conversation. */
  max?: number
  defaultValue?: number
  currency?: string
  locale?: string
  action?: MarketingAction
  contact?: MarketingAction
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_TIERS: UsageTier[] = [
  { upTo: 100_000, perThousand: 0 },
  { upTo: 1_000_000, perThousand: 0.4 },
  { upTo: 5_000_000, perThousand: 0.25 },
  { upTo: 20_000_000, perThousand: 0.15 },
]

const DEFAULT_ASSUMPTIONS = [
  { label: "Counted", text: "Deliveries your endpoint accepts" },
  { label: "Free", text: "Retries, replays and test traffic" },
  { label: "Billed", text: "On the first of the month, for the month before" },
]

/** Two significant digits, so the slider lands on numbers people say out loud. */
const tidy = (value: number) => {
  const power = 10 ** Math.max(0, Math.floor(Math.log10(value)) - 1)
  return Math.round(value / power) * power
}

function price(value: number, tiers: UsageTier[]) {
  let from = 0
  return tiers.map((tier) => {
    const units = Math.max(0, Math.min(value, tier.upTo) - from)
    const row = { ...tier, from, units, cost: (units / 1000) * tier.perThousand }
    from = tier.upTo
    return row
  })
}

/**
 * A slider for a feel, a field for the exact number, and the arithmetic in
 * view. Larger volumes get a person instead of a made-up total.
 */
export function PricingUsage({
  title = "Pay for what you deliver.",
  description = "The first 100,000 events are included. After that, each tier gets a lower rate.",
  unit = "events",
  unitDefinition = "One event is one webhook your endpoint accepts, up to 64 KB.",
  assumptions = DEFAULT_ASSUMPTIONS,
  base = { label: "Base plan", price: 20 },
  tiers = DEFAULT_TIERS,
  min: lower = 10_000,
  max: upper,
  defaultValue = 2_500_000,
  currency = "USD",
  locale = "en-US",
  action = { label: "Get started", href: "#start" },
  contact = { label: "Talk to us about volume", href: "#sales" },
  id,
  className,
}: PricingUsageProps) {
  const titleId = React.useId()
  const ceiling = tiers.at(-1)?.upTo ?? upper ?? 20_000_000
  const max = Math.max(1, Math.min(upper ?? ceiling, ceiling))
  const min = Math.min(Math.max(1, lower), max)
  const [value, setValue] = React.useState(() => Math.max(0, Math.round(defaultValue) || 0))
  const [draft, setDraft] = React.useState<string | null>(null)

  const count = React.useMemo(() => new Intl.NumberFormat(locale), [locale])
  const short = React.useMemo(
    () => new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }),
    [locale]
  )
  const money = React.useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency }),
    [currency, locale]
  )

  const overMax = value > max
  const rows = price(Math.min(value, max), tiers)
  const total = base.price + rows.reduce((sum, row) => sum + row.cost, 0)

  // The slider moves through orders of magnitude, so small amounts get room.
  const span = Math.log(max / min) || 1
  const position = (Math.log(Math.min(Math.max(value, min), max) / min) / span) * 1000

  const at = (units: number) => (Math.log(Math.min(Math.max(units, min), max) / min) / span) * 100
  const billed = Math.min(value, max)
  const current = rows.findIndex((row) => billed > row.from && billed <= row.upTo)
  const paidUnits = rows.reduce((sum, row) => sum + (row.perThousand > 0 ? row.units : 0), 0)
  const average = paidUnits > 0 ? (total - base.price) / (billed / 1000) : 0
  const topRate = Math.max(...tiers.map((tier) => tier.perThousand), 0.0001)
  const rateHeight = (rate: number) => (rate ? 20 + (rate / topRate) * 54 : 16)

  const group = count.formatToParts(10000).find((part) => part.type === "group")?.value
  const parse = (text: string) => {
    let digits = text.trim()
    if (group) digits = digits.replaceAll(group, "")
    for (let n = 0; n < 10; n++) digits = digits.replaceAll(count.format(n), String(n))
    return /^\d+$/.test(digits) && Number.isSafeInteger(Number(digits)) ? Number(digits) : null
  }
  const invalid = draft !== null && draft !== "" && parse(draft) === null
  const summary = [
    `${count.format(value)} ${unit} per month`,
    `${base.label} · ${money.format(base.price)}`,
    ...rows
      .filter((row) => row.units > 0)
      .map(
        (row) =>
          `${count.format(row.units)} × ${money.format(row.perThousand)} per 1,000 = ${money.format(row.cost)}`
      ),
    `Estimated monthly total before tax · ${money.format(total)}`,
  ].join("\n")

  return (
    <MarketingSection
      aria-labelledby={titleId}
      id={id}
      className={cn("[--rate:#006b4c] dark:[--rate:#7ce0bb]", className)}
    >
      <MarketingContainer>
        <SectionHeading align="split" titleId={titleId} title={title} description={description} />

        <div className="mt-(--mkt-head-gap) grid grid-cols-1 gap-y-6 rounded-[26px] border border-(--mkt-line) bg-(--mkt-frame) p-2 lg:grid-cols-[1.12fr_1fr] lg:gap-y-0 lg:p-3">
          <div className="mkt-form min-w-0 px-3 pt-4 min-[380px]:px-5 sm:px-9 sm:pt-8 lg:px-10 lg:pe-14">
            <Field className="gap-2.5">
              <FieldLabel className="text-[1rem] leading-6">
                <span className="first-letter:uppercase">{unit} each month</span>
              </FieldLabel>
              <Input
                inputMode="numeric"
                autoComplete="off"
                size="lg"
                aria-invalid={invalid || undefined}
                className="w-full rounded-xl px-4 [&_input]:h-14 [&_input]:text-[1.5rem] [&_input]:font-medium [&_input]:tracking-tight [&_input]:tabular-nums"
                value={draft ?? count.format(value)}
                onChange={(event) => {
                  const text = event.currentTarget.value
                  setDraft(text)
                  const next = parse(text)
                  if (next !== null) setValue(next)
                }}
                onBlur={() => {
                  if (!invalid) setDraft(null)
                }}
                onKeyDown={(event) => {
                  if (event.key === "Escape" || (event.key === "Enter" && !invalid)) setDraft(null)
                }}
              />
              <FieldDescription
                className={invalid ? "text-(--hui-color-foreground-danger-primary)" : "text-(--mkt-ink-soft)"}
              >
                {invalid ? "Use a whole number of zero or more." : unitDefinition}
              </FieldDescription>
            </Field>

            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-sm text-(--mkt-ink-soft)">
                <span>Rate per 1,000</span>
                <span className="font-medium text-(--rate) tabular-nums">
                  {overMax ? "Custom pricing" : `${money.format(average)} average`}
                </span>
              </div>
              <div aria-hidden="true" className="relative mx-[10px] mt-3 h-24 sm:h-31">
                {rows.map((row, index) => {
                  const left = at(row.from)
                  const width = at(row.upTo) - left
                  if (width <= 0) return null
                  const height = rateHeight(row.perThousand)
                  const filled = Math.min(100, Math.max(0, ((at(billed) - left) / width) * 100))
                  const here = index === current && !overMax
                  return (
                    <div
                      key={row.upTo}
                      className="absolute bottom-0 flex flex-col justify-end"
                      style={{ insetInlineStart: `${left}%`, width: `${width}%`, height: "100%" }}
                    >
                      <span
                        className={cn(
                          "mb-1.5 truncate text-center text-[0.8125rem] leading-4 tabular-nums",
                          here ? "font-medium text-(--rate)" : "text-(--mkt-ink-soft)",
                          width < 14 && "invisible",
                          "max-[440px]:text-[11px]"
                        )}
                      >
                        {row.perThousand === 0 ? "Free" : money.format(row.perThousand)}
                      </span>
                      <span
                        className="relative me-0.5 block overflow-hidden rounded-t-[6px] bg-(--mkt-wash)"
                        style={{ height: `${height}%` }}
                      >
                        <span className="absolute inset-0 bg-[repeating-linear-gradient(120deg,transparent_0_5px,var(--mkt-line)_5px_6px)]" />
                        <span
                          className={cn(
                            "absolute inset-y-0 start-0 border-t-2 border-(--rate) bg-[#b9f3d9] dark:bg-[#1b4a39]",
                            overMax && "opacity-50"
                          )}
                          style={{ width: `${filled}%` }}
                        />
                      </span>
                    </div>
                  )
                })}
                {!overMax && (
                  <span
                    className="absolute -bottom-4 w-px bg-(--rate)"
                    style={{
                      insetInlineStart: `${at(billed)}%`,
                      height: `calc(1rem + ${rateHeight(rows[current]?.perThousand ?? 0)}%)`,
                    }}
                  />
                )}
              </div>
              <Slider
                disabled={min === max}
                onKeyDownCapture={(event) => {
                  if (event.key === "Home" || event.key === "End") {
                    event.preventDefault()
                    event.stopPropagation()
                    setDraft(null)
                    setValue(event.key === "Home" ? 0 : max)
                    return
                  }
                  // A logarithmic step can round back to the same tidy number.
                  if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) return
                  event.preventDefault()
                  event.stopPropagation()
                  const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
                  const up = event.key === "ArrowUp" || event.key === (rtl ? "ArrowLeft" : "ArrowRight")
                  const amount = Math.max(min, Math.min(value, max))
                  const step =
                    10 ** Math.max(0, Math.floor(Math.log10(up ? amount : Math.max(1, amount - 1))) - 1)
                  const next = up ? (value < min ? min : tidy(amount + step)) : tidy(amount - step)
                  setDraft(null)
                  setValue(!up && value <= min ? 0 : Math.max(min, Math.min(max, next)))
                }}
                className="[&_[data-slot=slider-indicator]]:bg-(--rate) [&_[data-slot=slider-thumb-visual]]:border-2 [&_[data-slot=slider-thumb-visual]]:border-(--rate) pointer-coarse:[&_[data-slot=slider-control]]:h-11!"
                min={0}
                max={1000}
                step={1}
                value={position}
                onValueChange={(raw) => {
                  const step = Array.isArray(raw) ? raw[0] : raw
                  setDraft(null)
                  setValue(Math.min(max, Math.max(min, tidy(min * Math.exp((step / 1000) * span)))))
                }}
                getAriaLabel={() => `${unit} each month`}
                getAriaValueText={() => `${count.format(value)} ${unit}`}
              />
              <div className="mkt-meta mt-1 flex justify-between tabular-nums">
                <span>{short.format(min)}</span>
                <span>{short.format(max)}</span>
              </div>
            </div>

            <div role="group" aria-label="Volume presets" className="mt-4 flex flex-wrap gap-1.5 sm:gap-2">
              {tiers
                .filter((tier) => tier.upTo >= min && tier.upTo <= max)
                .map(({ upTo }) => (
                  <button
                    key={upTo}
                    type="button"
                    aria-pressed={value === upTo}
                    aria-label={`${count.format(upTo)} ${unit}`}
                    className="min-h-10 min-w-12 flex-1 cursor-pointer rounded-xl border border-(--mkt-line) px-2 text-sm font-medium tabular-nums hover:border-(--mkt-line-strong) focus-visible:[outline:var(--hui-focus-ring)] aria-pressed:border-(--rate) aria-pressed:bg-[#abedcc]/20 aria-pressed:text-(--rate)"
                    onClick={() => {
                      setDraft(null)
                      setValue(upTo)
                    }}
                  >
                    {short.format(upTo)}
                  </button>
                ))}
            </div>
          </div>

          <div
            data-theme="dark"
            className="flex min-w-0 flex-col rounded-[19px] bg-[#102824] p-4 text-[#fcfffe] min-[380px]:p-6 sm:p-9 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:p-10"
          >
            <div className="flex items-center gap-2 text-[0.9375rem] font-medium text-[#c2dfd6]">
              <ReceiptText className="size-5 shrink-0" aria-hidden="true" />
              Estimated monthly total
            </div>
            <output
              aria-live="polite"
              className="mt-4 block text-[clamp(2rem,9.5vw,4.125rem)] leading-[1.08] font-medium tracking-[-0.04em] text-[#a3f7d6] tabular-nums [overflow-wrap:anywhere]"
            >
              {invalid ? "—" : overMax ? "Let’s talk" : money.format(total)}
            </output>
            <p className="mt-2 text-sm text-[#c2dfd6] tabular-nums">
              {invalid
                ? "Enter a valid number to update the estimate."
                : overMax
                  ? `Above ${short.format(max)} ${unit}, ask us for a custom rate.`
                  : `For ${count.format(value)} ${unit}, before tax`}
            </p>
            <div className="mt-7 border-y border-dashed border-white/25 py-3">
              <table className="w-full table-fixed border-collapse text-[0.875rem] leading-5 tracking-[-0.005em] tabular-nums sm:text-[0.9375rem]">
                <caption className="sr-only">How the estimate is calculated</caption>
                <tbody>
                  <tr>
                    <th scope="row" className="py-3 text-start font-normal" colSpan={2}>
                      {base.label}
                    </th>
                    <td className="py-3 text-end [overflow-wrap:anywhere]">{money.format(base.price)}</td>
                  </tr>
                  {rows.map((row, index) => (
                    <tr
                      key={row.upTo}
                      className={cn(
                        "border-t border-white/12",
                        row.units === 0 ? "text-[#aac1b9]" : "text-white"
                      )}
                    >
                      <th scope="row" className="py-3 pe-3 text-start font-normal" colSpan={2}>
                        <span className="block">
                          {row.from === 0
                            ? `First ${short.format(row.upTo)}`
                            : `${short.format(row.from)} to ${short.format(row.upTo)}`}
                        </span>
                        <span
                          className={cn(
                            "mt-0.5 block text-[0.8125rem] text-[#aac1b9]",
                            index === current && !overMax && "text-[#a3f7d6]"
                          )}
                        >
                          {row.perThousand === 0
                            ? "Included"
                            : `${!overMax && row.units ? short.format(row.units) + " × " : ""}${money.format(row.perThousand)} per 1K`}
                        </span>
                      </th>
                      <td className="py-3 text-end [overflow-wrap:anywhere]">
                        {overMax || invalid ? "—" : money.format(row.cost)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-auto pt-6">
              {!invalid && !overMax && <CopyEstimate key={summary} summary={summary} />}
              <ActionGroup actions={overMax ? [contact] : [action]} className="*:w-full" />
            </div>
          </div>

          {assumptions.length > 0 && (
            <dl className="m-0 px-3 pb-4 min-[380px]:px-5 sm:px-9 lg:mt-auto lg:px-10 lg:pt-7 lg:pe-14 lg:pb-7">
              {assumptions.map((item) => (
                <div
                  key={item.label}
                  className="grid gap-y-1 border-t border-(--mkt-line) py-3 text-[0.9375rem] text-pretty min-[420px]:grid-cols-[5.75rem_1fr]"
                >
                  <dt className="text-(--mkt-ink-soft)">{item.label}</dt>
                  <dd className="m-0">{item.text}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

function CopyEstimate({ summary }: { summary: string }) {
  const [state, setState] = React.useState<"ready" | "copied" | "manual">("ready")
  React.useEffect(() => {
    if (state !== "copied") return
    const timer = setTimeout(() => setState("ready"), 2500)
    return () => clearTimeout(timer)
  }, [state])
  async function copy() {
    try {
      await navigator.clipboard.writeText(summary)
      setState("copied")
    } catch {
      setState("manual")
    }
  }
  return (
    <div className="mb-4">
      <button
        type="button"
        onClick={copy}
        aria-live="polite"
        className="mkt-link inline-flex min-h-10 cursor-pointer items-center gap-2 text-sm font-medium text-[#c2dfd6] hover:text-white"
      >
        {state === "copied" ? (
          <Check aria-hidden="true" className="size-4" />
        ) : (
          <Copy aria-hidden="true" className="size-4" />
        )}
        {state === "copied" ? "Estimate copied" : "Copy estimate"}
      </button>
      {state === "manual" && (
        <textarea
          aria-label="Select and copy the estimate"
          readOnly
          value={summary}
          onFocus={(event) => event.target.select()}
          rows={5}
          className="mt-2 w-full rounded-lg border border-white/20 bg-white/5 p-3 text-sm"
        />
      )}
    </div>
  )
}

export type { PricingUsageProps, UsageTier }
