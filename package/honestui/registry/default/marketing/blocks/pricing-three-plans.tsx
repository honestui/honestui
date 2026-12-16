"use client"

import * as React from "react"
import { Check as CheckIcon, Minus as MinusIcon, Plus as PlusIcon } from "honestui/icons"

import { PlanMark } from "@/registry/default/blocks/components/plan-mark"
import { cn } from "@/lib/utils"
import { BillingToggle, type Billing } from "@/registry/default/marketing/foundation/billing-toggle"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingAction } from "@/registry/default/marketing/foundation/types"
import { Button } from "@/registry/default/ui/button"

interface PricingPlan {
  name: string
  description: string
  /** Per unit, per month, when billed monthly. */
  monthly: number
  /** Per unit, per month, when billed yearly. */
  yearly: number
  /** What one price covers, such as "person". Leave out for a flat price. */
  unit?: string
  action: MarketingAction
  /** A line above the list, such as "Everything in Solo, plus". */
  includes?: string
  features: string[]
  /** A short reason. Marks the plan you recommend. */
  recommended?: string
  /**
   * The team sizes this plan suits. When plans set it, the first plan that
   * fits the size the visitor enters is the recommended one.
   */
  fits?: { min?: number; max?: number; reason?: string }
}

interface PricingThreePlansProps {
  title?: React.ReactNode
  description?: React.ReactNode
  plans?: PricingPlan[]
  currency?: string
  locale?: string
  defaultBilling?: Billing
  yearlyNote?: string
  note?: React.ReactNode
  /** The team size the prices are worked out for at first. */
  defaultSeats?: number
  /** Shows the team size field. Turn it off to show prices per person only. */
  seatPicker?: boolean
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

export const RECTO_PLANS: PricingPlan[] = [
  {
    name: "Solo",
    description: "For independent writers and consultants.",
    monthly: 0,
    yearly: 0,
    action: { label: "Start free", href: "#start" },
    includes: "Solo includes",
    features: ["10 active documents", "3 reviewers per document", "Version history for 30 days"],
    fits: { max: 1, reason: "For one writer" },
  },
  {
    name: "Team",
    description: "For teams with a regular review cycle.",
    monthly: 15,
    yearly: 12,
    unit: "person",
    action: { label: "Try Team for 14 days", href: "#trial" },
    includes: "Everything in Solo, plus",
    features: [
      "Unlimited documents and reviewers",
      "Approval steps and due dates",
      "Full version history",
      "Slack and email reminders",
    ],
    recommended: "Most teams start here",
    fits: { min: 2, max: 49 },
  },
  {
    name: "Company",
    description: "For organizations with audit requirements.",
    monthly: 25,
    yearly: 20,
    unit: "person",
    action: { label: "Talk to sales", href: "#sales" },
    includes: "Everything in Team, plus",
    features: [
      "Audit export and retention rules",
      "Single sign-on and SCIM",
      "Choice of EU or US storage",
      "Dedicated support",
    ],
    fits: { min: 50, reason: "For 50+ writers" },
  },
]

const MAX_SEATS = 500
const clampSeats = (value: number) => Math.min(MAX_SEATS, Math.max(1, Math.round(value) || 1))

/**
 * Three plans on one grid. Names, prices, actions, and lists share their rows,
 * so the eye can compare across without hunting. Enter a team size and every
 * plan works out its own total, and the recommendation moves to the plan that
 * fits.
 */
export function PricingThreePlans({
  title = "Pay for the people who write.",
  description = "Reviewers are free, even outside your company.",
  plans = RECTO_PLANS,
  currency = "USD",
  locale = "en-US",
  defaultBilling = "yearly",
  yearlyNote = "Save 20%",
  note = "Prices exclude tax. Change or cancel at the end of any billing period.",
  defaultSeats = 8,
  seatPicker = true,
  id,
  className,
}: PricingThreePlansProps) {
  const titleId = React.useId()
  const seatsId = React.useId()
  const [billing, setBilling] = React.useState<Billing>(defaultBilling)
  const [seats, setSeats] = React.useState(() => clampSeats(defaultSeats))
  const [draft, setDraft] = React.useState<string | null>(null)
  const money = React.useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
        minimumFractionDigits: 0,
      }),
    [currency, locale]
  )

  const people = (count: number) => `${count} ${count === 1 ? "person" : "people"}`
  const sized = seatPicker && plans.some((plan) => plan.fits)
  const fitsAt = (plan: PricingPlan) =>
    !plan.fits || (seats >= (plan.fits.min ?? 1) && seats <= (plan.fits.max ?? Infinity))
  const fitting = sized ? plans.findIndex((plan) => plan.fits && fitsAt(plan)) : -1
  const picked = sized ? fitting : plans.findIndex((plan) => plan.recommended)
  const reason = (plan: PricingPlan) =>
    sized ? (plan.fits?.reason ?? `Best for ${people(seats)}`) : plan.recommended

  const setCount = (next: number) => {
    setDraft(null)
    setSeats(clampSeats(next))
  }

  const basis = (plan: PricingPlan) => {
    if (plan.monthly === 0 && plan.yearly === 0) {
      if (!sized || fitsAt(plan)) return "Free, with no card"
      return plan.fits?.max === 1 ? "Only for one person" : `Up to ${people(plan.fits?.max ?? 1)}`
    }
    if (seatPicker && plan.unit) {
      return billing === "yearly"
        ? `${money.format(plan.yearly * seats * 12)} a year for ${people(seats)}`
        : `${money.format(plan.monthly * seats)} a month for ${people(seats)}`
    }
    const per = plan.unit ? ` per ${plan.unit}` : ""
    return billing === "yearly"
      ? `${money.format(plan.yearly * 12)}${per}, billed once a year`
      : `Billed every month${per && `, ${per.trim()}`}`
  }

  const chosen = plans[picked]
  const saving = chosen ? (chosen.monthly - chosen.yearly) * (chosen.unit ? seats : 1) * 12 : 0
  const columnCount = Math.max(1, Math.min(plans.length, 3))

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading
          titleId={titleId}
          title={title}
          description={description}
          align="center"
          className="[&>div]:max-w-[30ch]"
        />
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          <BillingToggle value={billing} onValueChange={setBilling} yearlyNote={yearlyNote} />
          {seatPicker && (
            <div className="flex max-w-full flex-wrap items-center justify-center gap-0.5">
              <label htmlFor={seatsId} className="me-3 text-sm text-(--mkt-ink-soft) [font-weight:500]">
                Team size
              </label>
              <div className="flex items-center rounded-xl border border-(--mkt-line-strong) bg-(--mkt-frame) p-[3px] shadow-xs">
                <StepButton label="One fewer person" disabled={seats <= 1} onClick={() => setCount(seats - 1)}>
                  <MinusIcon aria-hidden="true" className="size-4" strokeWidth={1.75} />
                </StepButton>
                <input
                  id={seatsId}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={draft ?? String(seats)}
                  onChange={(event) => {
                    const text = event.currentTarget.value.replace(/[^\d]/g, "")
                    const count = clampSeats(Number(text))
                    setDraft(text ? String(count) : "")
                    if (text) setSeats(count)
                  }}
                  onBlur={() => setDraft(null)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") setDraft(null)
                    if (event.key === "ArrowUp") {
                      event.preventDefault()
                      setCount(seats + 1)
                    }
                    if (event.key === "ArrowDown") {
                      event.preventDefault()
                      setCount(seats - 1)
                    }
                  }}
                  aria-describedby={`${seatsId}-unit`}
                  className="h-9 w-11 rounded-md border-0 bg-transparent text-center text-base text-(--mkt-ink) tabular-nums outline-none [font-weight:500] focus-visible:[outline:var(--hui-focus-ring)]"
                />
                <span id={`${seatsId}-unit`} className="sr-only">
                  people who write, from 1 to {MAX_SEATS}
                </span>
                <StepButton
                  label="One more person"
                  disabled={seats >= MAX_SEATS}
                  onClick={() => setCount(seats + 1)}
                >
                  <PlusIcon aria-hidden="true" className="size-4" strokeWidth={1.75} />
                </StepButton>
              </div>
            </div>
          )}
        </div>

        {sized && chosen && (
          <div
            className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center text-sm leading-5 tabular-nums"
            data-slot="plan-estimate"
          >
            <p className="m-0 flex flex-wrap items-baseline justify-center gap-x-1.5">
              <strong className="text-(--mkt-ink) [font-weight:500]">{chosen.name}</strong>
              <span className="text-(--mkt-ink-soft)">{basis(chosen)}</span>
            </p>
            {saving > 0 && (
              <span className="text-(--mkt-accent-ink) [font-weight:500]">
                {billing === "yearly"
                  ? `You save ${money.format(saving)} a year`
                  : `Save ${money.format(saving)} with yearly billing`}
              </span>
            )}
          </div>
        )}

        <ul
          style={{ "--plan-columns": columnCount } as React.CSSProperties}
          className={cn(
            "mx-auto mt-9 mb-0 grid list-none gap-4 p-0 lg:mt-11 lg:grid-cols-[repeat(var(--plan-columns),minmax(0,1fr))] lg:gap-y-0",
            plans.length === 1 && "max-w-[26rem]",
            plans.length === 2 && "max-w-[50rem]"
          )}
        >
          {plans.map((plan, index) => {
            const isPicked = index === picked
            return (
              <li
                key={plan.name}
                className={cn(
                  "grid min-w-0 content-start rounded-(--mkt-radius-panel) border bg-(--mkt-frame) p-[clamp(1.25rem,2.25vw,2rem)] motion-safe:transition-[background-color,border-color,box-shadow] motion-safe:duration-300 lg:row-span-5 lg:grid-rows-subgrid",
                  isPicked
                    ? "border-(--mkt-accent) bg-[linear-gradient(var(--mkt-accent-wash),transparent_45%)] shadow-[0_0_0_3px_var(--mkt-accent-wash),0_12px_32px_-16px_var(--mkt-line-strong)]"
                    : "border-(--mkt-line) shadow-xs"
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 data-slot="plan-name" className="mkt-title flex items-center gap-2.5">
                    <PlanMark
                      tier={index + 1}
                      className={cn("size-8 shrink-0", isPicked && "text-(--mkt-accent)")}
                    />
                    {plan.name}
                  </h3>
                  {isPicked && reason(plan) && (
                    <span className="mkt-swap text-[0.8125rem] leading-5 text-(--mkt-accent-ink) [font-weight:550]">
                      {reason(plan)}
                    </span>
                  )}
                </div>
                <p className="mkt-body mt-3 text-[0.9375rem]">{plan.description}</p>
                <div className="mt-6 min-w-0">
                  <p className="m-0 flex flex-wrap items-baseline gap-2">
                    <span
                      key={billing}
                      className="mkt-swap -ms-[0.04em] text-[clamp(2.75rem,2.1rem+1.5vw,3.375rem)] leading-none tracking-[-0.028em] [overflow-wrap:anywhere] [font-weight:550]"
                    >
                      {money.format(billing === "yearly" ? plan.yearly : plan.monthly)}
                    </span>
                    {plan.unit && <span className="mkt-meta">per {plan.unit} / mo</span>}
                  </p>
                  <p className="mkt-meta mt-2 tabular-nums">{basis(plan)}</p>
                </div>
                <div className="mt-6">
                  <Button
                    size="lg"
                    variant={plan.action.variant ?? (isPicked ? "accent" : "outline")}
                    className="w-full whitespace-normal [font-size:0.9375rem]"
                    render={
                      <a
                        href={plan.action.href}
                        target={plan.action.external ? "_blank" : undefined}
                        rel={plan.action.external ? "noreferrer" : undefined}
                      />
                    }
                  >
                    {plan.action.label}
                    <span className="sr-only">, {plan.name} plan</span>
                  </Button>
                </div>
                <div className="mt-6 border-t border-(--mkt-line) pt-5">
                  {plan.includes && (
                    <p className="mkt-meta mb-3 text-(--mkt-ink) [font-weight:550]">{plan.includes}</p>
                  )}
                  <ul className="m-0 grid list-none gap-2.5 p-0">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex gap-2.5 text-[0.9375rem] leading-6">
                        <CheckIcon
                          aria-hidden="true"
                          strokeWidth={2}
                          className={cn(
                            "mt-1 size-4 shrink-0",
                            isPicked ? "text-(--mkt-accent-ink)" : "text-(--mkt-ink-soft)"
                          )}
                        />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            )
          })}
        </ul>

        <p aria-live="polite" className="sr-only">
          {sized && chosen ? `For ${people(seats)}, ${chosen.name} is recommended. ${basis(chosen)}.` : ""}
        </p>
        {note && <p className="mkt-meta mt-6 text-center">{note}</p>}
      </MarketingContainer>
    </MarketingSection>
  )
}

function StepButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled?: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-(--mkt-radius-control) border-0 bg-transparent text-(--mkt-ink-soft) motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease) hover:bg-(--mkt-wash) hover:text-(--mkt-ink) focus-visible:[outline:var(--hui-focus-ring)] disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent pointer-coarse:size-11"
    >
      {children}
    </button>
  )
}

export type { PricingPlan, PricingThreePlansProps }
