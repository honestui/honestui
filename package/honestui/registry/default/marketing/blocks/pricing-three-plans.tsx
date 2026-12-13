"use client"

import * as React from "react"
import {
  Check as CheckIcon,
  Minus as MinusIcon,
  Plus as PlusIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import {
  BillingToggle,
  type Billing,
} from "@/registry/default/marketing/foundation/billing-toggle"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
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
  /** A line above the list, such as "Everything in Solo, and". */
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

const DEFAULT_PLANS: PricingPlan[] = [
  {
    name: "Solo",
    description: "For one person with documents other people sign.",
    monthly: 0,
    yearly: 0,
    action: { label: "Start free", href: "#start" },
    features: ["10 active documents", "3 reviewers per document", "Version history for 30 days"],
    fits: { max: 1, reason: "Right for one person" },
  },
  {
    name: "Team",
    description: "For a team that approves things every week.",
    monthly: 15,
    yearly: 12,
    unit: "person",
    action: { label: "Try Team for 14 days", href: "#trial" },
    includes: "Everything in Solo, and",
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
    description: "For work that has to stand up to an audit.",
    monthly: 25,
    yearly: 20,
    unit: "person",
    action: { label: "Talk to sales", href: "#sales" },
    includes: "Everything in Team, and",
    features: [
      "Audit export and retention rules",
      "Single sign-on and SCIM",
      "Data kept in the EU or the US",
      "A named person for support",
    ],
    fits: { min: 50, reason: "Sign-on and audit, from 50 people" },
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
  description = "Reviewers are free on every plan, inside and outside your company.",
  plans = DEFAULT_PLANS,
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
    sized ? (plan.fits?.reason ?? `Right for ${people(seats)}`) : plan.recommended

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
  const leadIns = plans.some((plan) => plan.includes)
  const saving = chosen
    ? (chosen.monthly - chosen.yearly) * (chosen.unit ? seats : 1) * 12
    : 0
  const columnCount = Math.max(1, Math.min(plans.length, 3))

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        {/* The controls sit on the container's right edge, level with the description. */}
        <div className="grid gap-x-(--mkt-column-gap) gap-y-8 lg:grid-cols-12 lg:items-end">
          <SectionHeading titleId={titleId} title={title} description={description} className="lg:col-span-7" />
          <div className="grid w-full gap-2 sm:w-[23rem] lg:col-span-5 lg:justify-self-end">
            {seatPicker && (
              <div className="flex h-[2.875rem] items-center justify-between gap-1 rounded-(--mkt-radius-frame) bg-(--mkt-wash) p-[3px] pointer-coarse:h-[3.125rem]">
                <label
                  htmlFor={seatsId}
                  className="me-auto ps-3.5 pe-1.5 text-[0.875rem] leading-5 whitespace-nowrap text-(--mkt-ink-soft) [font-weight:500]"
                >
                  Team size
                </label>
                <StepButton
                  label="One fewer person"
                  disabled={seats <= 1}
                  onClick={() => setCount(seats - 1)}
                >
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
                  className="h-full w-[3.25rem] rounded-(--mkt-radius-control) border-0 bg-(--mkt-frame) text-center text-[0.9375rem] text-(--mkt-ink) tabular-nums shadow-[0_0_0_0.5px_var(--mkt-line-strong),0_1px_2px_rgb(0_0_0/0.06)] outline-none [font-weight:500] focus-visible:[outline:var(--hui-focus-ring)]"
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
            )}
            <BillingToggle value={billing} onValueChange={setBilling} yearlyNote={yearlyNote} className="grid w-full" />
          </div>
        </div>

        {sized && chosen && (
          <div
            className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-(--mkt-radius-frame) border border-(--mkt-line) px-5 py-4 text-[0.9375rem] leading-6 tabular-nums"
            data-slot="plan-estimate"
          >
            <p className="m-0 flex flex-wrap items-baseline gap-x-2">
              <strong className="text-(--mkt-ink) [font-weight:500]">{chosen.name}</strong>
              <span className="text-(--mkt-ink-soft)">{basis(chosen)}</span>
            </p>
            {saving > 0 && (
              <span className="text-(--mkt-accent-ink) [font-weight:500]">
                {billing === "yearly" ? `You save ${money.format(saving)} a year` : `Save ${money.format(saving)} with yearly billing`}
              </span>
            )}
          </div>
        )}

        <ul
          style={{ "--plan-columns": columnCount } as React.CSSProperties}
          className={cn(
            "relative m-0 grid list-none gap-3 p-0 lg:grid-cols-[repeat(var(--plan-columns),minmax(0,1fr))] lg:grid-rows-[repeat(5,auto)] lg:gap-x-0 lg:gap-y-0 lg:rounded-(--mkt-radius-panel) lg:bg-(--mkt-wash) lg:p-2",
            sized && chosen ? "mt-3" : "mt-(--mkt-head-gap)"
          )}
        >
          {/* The raised plate slides to whichever plan is recommended. */}
          {picked >= 0 && plans.length <= 3 && (
            <li
              role="presentation"
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-2 hidden rounded-(--mkt-radius-frame) bg-(--mkt-frame) shadow-(--mkt-frame-shadow) motion-safe:transition-[inset-inline-start] motion-safe:duration-500 motion-safe:ease-(--mkt-ease) lg:block"
              style={{
                width: `calc((100% - 1rem) / ${plans.length})`,
                insetInlineStart: `calc(0.5rem + ${picked} * (100% - 1rem) / ${plans.length})`,
              }}
            />
          )}
          {plans.map((plan, index) => {
            const isPicked = index === picked
            const outgrown = sized && plan.monthly === 0 && !fitsAt(plan)
            return (
              <li
                key={plan.name}
                className={cn(
                  "relative grid content-start rounded-(--mkt-radius-panel) p-6 motion-safe:transition-[background-color,box-shadow] motion-safe:duration-300 motion-safe:ease-(--mkt-ease) sm:p-8 lg:row-span-5 lg:grid-rows-subgrid lg:rounded-(--mkt-radius-frame) lg:bg-transparent lg:shadow-none",
                  isPicked
                    ? "bg-(--mkt-frame) shadow-(--mkt-frame-shadow) ring-1 ring-(--mkt-line-strong)"
                    : "bg-(--mkt-wash)",
                  isPicked && plans.length > 3 && "lg:bg-(--mkt-frame) lg:shadow-(--mkt-frame-shadow)"
                )}
              >
                <div className={cn("flex flex-col", sized && "min-h-[3.25rem]")}>
                  <h3 data-slot="plan-name" className="mkt-title text-(--mkt-ink)">
                    {plan.name}
                  </h3>
                  {isPicked && reason(plan) && (
                    <p
                      key={`${plan.name}-${picked}`}
                      className="mkt-swap m-0 mt-0.5 text-[0.875rem] leading-5 text-(--mkt-accent-ink) [font-weight:500]"
                    >
                      {reason(plan)}
                    </p>
                  )}
                </div>

                <p className="mkt-body mt-1.5 max-w-[22rem]">
                  {plan.description}
                </p>

                <div className="mt-6 min-w-0">
                  <p className="m-0 flex flex-wrap items-baseline gap-2">
                    <span
                      className={cn(
                        "ms-[-0.04em] [overflow-wrap:anywhere] text-[clamp(3rem,2.5rem+1.6vw,3.75rem)] leading-none tracking-[-0.05em] tabular-nums [font-weight:500] motion-safe:transition-colors motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                        outgrown ? "text-(--mkt-ink-soft)" : "text-(--mkt-ink)"
                      )}
                    >
                      {money.format(billing === "yearly" ? plan.yearly : plan.monthly)}
                    </span>
                    {plan.unit && <span className="mkt-meta">per {plan.unit}, a month</span>}
                  </p>
                  <p
                    className={cn(
                      "m-0 mt-2 text-[0.875rem] leading-5 tabular-nums",
                      seatPicker && plan.unit && !outgrown ? "text-(--mkt-ink) [font-weight:500]" : "text-(--mkt-ink-soft)"
                    )}
                  >
                    {basis(plan)}
                  </p>
                </div>

                <div className="mt-6">
                  <Button
                    size="lg"
                    variant={plan.action.variant ?? (isPicked ? "default" : "outline")}
                    className="w-full [font-size:0.9375rem]"
                    render={<a href={plan.action.href} />}
                  >
                    {plan.action.label}
                    <span className="sr-only">, {plan.name} plan</span>
                  </Button>
                </div>

                <div className="mt-8">
                  {/* Lists start on one line across the plans, even where a plan has no lead-in. */}
                  {plan.includes ? (
                    <p className="mkt-meta mb-3">{plan.includes}</p>
                  ) : (
                    leadIns && <p aria-hidden="true" className="mkt-meta mb-3 max-lg:hidden">&nbsp;</p>
                  )}
                  <ul className="m-0 grid list-none gap-2.5 p-0">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex gap-2.5 text-[1rem] leading-6 tracking-[-0.01em] text-(--mkt-ink)"
                      >
                        <CheckIcon
                          aria-hidden="true"
                          className="mt-1 size-4 shrink-0 text-(--mkt-ink-soft)"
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
          {sized && chosen
            ? `For ${people(seats)}, ${chosen.name} is recommended. ${basis(chosen)}.`
            : ""}
        </p>
        {note && <p className="mkt-meta mt-5">{note}</p>}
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
      className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-(--mkt-radius-control) border-0 bg-transparent text-(--mkt-ink-soft) motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease) hover:bg-(--mkt-frame) hover:text-(--mkt-ink) focus-visible:[outline:var(--hui-focus-ring)] disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent pointer-coarse:size-11"
    >
      {children}
    </button>
  )
}

export type { PricingPlan, PricingThreePlansProps }
