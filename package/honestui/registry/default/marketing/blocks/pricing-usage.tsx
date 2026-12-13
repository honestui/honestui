"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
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
  description = "Spool charges for delivered events. The rate falls as you send more.",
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
  action = { label: "Start with 100,000 free", href: "#start" },
  contact = { label: "Talk to us about volume", href: "#sales" },
  id,
  className,
}: PricingUsageProps) {
  const titleId = React.useId()
  const ceiling = tiers.at(-1)?.upTo ?? 20_000_000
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

  const at = (units: number) =>
    (Math.log(Math.min(Math.max(units, min), max) / min) / span) * 100
  const billed = Math.min(value, max)
  const current = rows.findIndex((row) => billed > row.from && billed <= row.upTo)
  const paidUnits = rows.reduce((sum, row) => sum + (row.perThousand > 0 ? row.units : 0), 0)
  const average = paidUnits > 0 ? (total - base.price) / (billed / 1000) : 0
  const topRate = Math.max(...tiers.map((tier) => tier.perThousand), 0.0001)

  const commit = (text: string) => {
    const digits = text.replace(/[^\d]/g, "")
    if (digits) setValue(Math.min(Number.MAX_SAFE_INTEGER, Number(digits)))
  }

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading align="split" titleId={titleId} title={title} description={description} />

        <div className="mt-(--mkt-head-gap) grid grid-cols-1 gap-2 rounded-(--mkt-radius-panel) bg-(--mkt-wash) p-2 lg:grid-cols-12">
          <div className="mkt-form flex flex-col p-3 min-[380px]:p-5 sm:p-9 lg:col-span-6 lg:p-11">
            <Field className="gap-2">
              <FieldLabel className="[font-size:1rem] [line-height:1.5rem]">
                <span className="first-letter:uppercase">{unit} each month</span>
              </FieldLabel>
              <Input
                inputMode="numeric"
                autoComplete="off"
                size="lg"
                className="w-full max-w-[16rem]"
                value={draft ?? count.format(value)}
                onChange={(event) => {
                  setDraft(event.currentTarget.value)
                  commit(event.currentTarget.value)
                }}
                onBlur={() => setDraft(null)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") setDraft(null)
                }}
              />
              <FieldDescription>{unitDefinition}</FieldDescription>
            </Field>

            {/* The rate for each tier, drawn on the same scale as the slider under it. */}
            <div className="mt-9">
              <p className="m-0 text-[0.9375rem] leading-6 tracking-[-0.008em] text-(--mkt-ink) tabular-nums">
                {overMax ? (
                  <span className="[font-weight:500]">Rates agreed together</span>
                ) : (
                  <>
                    <span className="text-(--mkt-ink-soft)">Average </span>
                    <span className="[font-weight:500]">{money.format(average)} per 1K</span>
                  </>
                )}
              </p>
              <div aria-hidden="true" className="relative mx-[10px] mt-4 h-28">
                {rows.map((row, index) => {
                  const left = at(Math.max(row.from, min))
                  const width = at(row.upTo) - left
                  const height = row.perThousand === 0 ? 12 : 22 + (row.perThousand / topRate) * 78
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
                          "mb-1.5 ps-2 text-[0.8125rem] leading-4 whitespace-nowrap tabular-nums motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                          here ? "text-(--mkt-accent-ink) [font-weight:500]" : "text-(--mkt-ink-soft)",
                          width < 14 && "invisible",
                          width < 22 && "max-sm:invisible"
                        )}
                      >
                        {row.perThousand === 0 ? "Free" : money.format(row.perThousand)}
                      </span>
                      <span
                        className="relative block overflow-hidden rounded-t-[4px] bg-[color-mix(in_oklch,var(--mkt-ink)_6%,transparent)]"
                        style={{ height: `${height}%`, marginInlineEnd: index < rows.length - 1 ? 2 : 0 }}
                      >
                        <span
                          className={cn(
                            "absolute inset-y-0 start-0 border-t-2",
                            overMax
                              ? "border-(--mkt-ink-faint) bg-[color-mix(in_oklch,var(--mkt-ink)_10%,transparent)]"
                              : "border-(--mkt-accent) bg-(--mkt-accent-wash)"
                          )}
                          style={{ width: `${overMax ? 100 : filled}%` }}
                        />
                      </span>
                    </div>
                  )
                })}
                {!overMax && (
                  <span
                    className="absolute inset-y-0 w-px bg-(--mkt-ink)"
                    style={{ insetInlineStart: `${at(billed)}%` }}
                  />
                )}
              </div>
              <Slider
                disabled={min === max}
                onKeyDownCapture={(event) => {
                  // A logarithmic step can round back to the same tidy number.
                  if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) return
                  event.preventDefault()
                  event.stopPropagation()
                  const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
                  const up = event.key === "ArrowUp" || event.key === (rtl ? "ArrowLeft" : "ArrowRight")
                  const amount = Math.max(min, Math.min(value, max))
                  const step = 10 ** Math.max(0, Math.floor(Math.log10(up ? amount : Math.max(1, amount - 1))) - 1)
                  const next = up ? tidy(amount + step) : tidy(amount - step)
                  setDraft(null)
                  setValue(Math.max(min, Math.min(max, next)))
                }}
                className="-mt-px pointer-coarse:[&_[data-slot=slider-control]]:h-11!"
                min={0}
                max={1000}
                step={1}
                value={position}
                onValueChange={(raw) => {
                  const step = Array.isArray(raw) ? raw[0] : raw
                  setDraft(null)
                  setValue(
                    Math.min(max, Math.max(min, tidy(min * Math.exp((step / 1000) * span))))
                  )
                }}
                getAriaLabel={() => `${unit} each month`}
                getAriaValueText={() => `${count.format(value)} ${unit}`}
              />
              <div className="mkt-meta mt-1 flex justify-between tabular-nums">
                <span>{short.format(min)}</span>
                <span>{short.format(max)}</span>
              </div>
            </div>

            <div role="group" aria-label="Volume presets" className="mt-5 flex flex-wrap gap-1.5 sm:gap-2">
              {tiers.filter((tier) => tier.upTo >= min && tier.upTo <= max).map(({ upTo }) => (
                <button
                  key={upTo}
                  type="button"
                  aria-pressed={value === upTo}
                  aria-label={`${count.format(upTo)} ${unit}`}
                  className="min-h-9 cursor-pointer rounded-full border border-solid border-(--mkt-line-strong) bg-transparent px-2 sm:px-3 text-[0.875rem] text-(--mkt-ink) tabular-nums hover:bg-(--mkt-frame) focus-visible:[outline:var(--hui-focus-ring)] aria-pressed:bg-(--mkt-ink) aria-pressed:text-(--mkt-paper) pointer-coarse:min-h-11"
                  onClick={() => { setDraft(null); setValue(upTo) }}
                >
                  {short.format(upTo)}
                </button>
              ))}
            </div>
            {assumptions.length > 0 && (
              <dl className="m-0 mt-10 lg:mt-auto lg:pt-10">
                {assumptions.map((item) => (
                  <div
                    key={item.label}
                    className="grid grid-cols-[5.5rem_1fr] items-baseline border-t border-(--mkt-line) py-3 last:pb-0"
                  >
                    <dt className="mkt-meta">{item.label}</dt>
                    <dd className="m-0 text-[0.9375rem] leading-6 tracking-[-0.008em]">
                      {item.text}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div className="flex flex-col rounded-(--mkt-radius-frame) border border-transparent bg-(--mkt-frame) p-3 min-[380px]:p-5 sm:p-9 lg:col-span-6 lg:p-11 dark:border-(--mkt-line)">
            <p className="mkt-meta">Estimated monthly total</p>
            <output
              aria-live="polite"
              className="mt-2 ms-[-0.04em] block text-[clamp(2rem,13vw,3rem)] sm:text-[clamp(3rem,2.2rem+3vw,4.75rem)] leading-none tracking-[-0.055em] text-(--mkt-ink) tabular-nums [font-weight:500]"
            >
              {overMax ? "Let’s talk" : money.format(total)}
            </output>
            <p className="mkt-meta mt-3 tabular-nums">
              {overMax
                ? `Above ${short.format(max)} ${unit}, rates are agreed together`
                : `For ${count.format(value)} ${unit}, before tax`}
            </p>

            <table className="mt-8 w-full border-collapse text-[0.8125rem] min-[380px]:text-[0.875rem] sm:text-[1rem] leading-6 tracking-[-0.01em]">
              <caption className="sr-only">How the estimate is calculated</caption>
              <tbody>
                <tr className="border-t border-(--mkt-line)">
                  <th scope="row" className="py-3 text-start font-normal text-(--mkt-ink)">
                    {base.label}
                  </th>
                  <td className="py-3" />
                  <td className="ps-2 sm:w-[6.5rem] py-3 text-end text-(--mkt-ink) tabular-nums">
                    {money.format(base.price)}
                  </td>
                </tr>
                {rows.map((row, index) => (
                  <tr
                    key={row.upTo}
                    data-current={index === current && !overMax ? "" : undefined}
                    className={cn(
                      "border-t border-(--mkt-line) motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                      row.units === 0 && !overMax ? "text-(--mkt-ink-soft)" : "text-(--mkt-ink)"
                    )}
                  >
                    <th scope="row" className="py-3 text-start font-normal tabular-nums">
                      {row.from === 0
                        ? `First ${short.format(row.upTo)}`
                        : `${short.format(row.from)} to ${short.format(row.upTo)}`}
                    </th>
                    <td
                      className={cn(
                        "px-1 py-3 text-end tabular-nums",
                        index === current && !overMax
                          ? "text-(--mkt-accent-ink) [font-weight:500]"
                          : "text-(--mkt-ink-soft)"
                      )}
                    >
                      {row.perThousand === 0 ? "Included" : `${money.format(row.perThousand)} per 1K`}
                    </td>
                    <td className="ps-2 sm:w-[6.5rem] py-3 text-end tabular-nums">
                      {overMax ? "" : money.format(row.cost)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="mt-auto pt-8">
              <ActionGroup
                actions={overMax ? [contact] : [action]}
                className="*:w-full"
              />
            </div>
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { PricingUsageProps, UsageTier }
