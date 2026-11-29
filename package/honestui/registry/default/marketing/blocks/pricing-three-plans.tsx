"use client"

import * as React from "react"
import { Check as CheckIcon } from "honestui/icons"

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
    includes: "Includes",
    features: ["10 active documents", "3 reviewers per document", "Version history for 30 days"],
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
  },
]

/**
 * Three plans on one grid. Names, prices, actions, and lists share their rows,
 * so the eye can compare across without hunting.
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
  id,
  className,
}: PricingThreePlansProps) {
  const titleId = React.useId()
  const [billing, setBilling] = React.useState<Billing>(defaultBilling)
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

  const basis = (plan: PricingPlan) => {
    if (plan.monthly === 0) return "Free, with no card"
    const per = plan.unit ? ` per ${plan.unit}` : ""
    return billing === "yearly"
      ? `${money.format(plan.yearly * 12)}${per}, billed once a year`
      : `Billed every month${per && `, ${per.trim()}`}`
  }

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="flex flex-col gap-x-10 gap-y-7 md:flex-row md:items-end md:justify-between">
          <SectionHeading titleId={titleId} title={title} description={description} />
          <BillingToggle
            value={billing}
            onValueChange={setBilling}
            yearlyNote={yearlyNote}
            className="self-start md:self-auto"
          />
        </div>

        <ul className="m-0 mt-(--mkt-head-gap) grid list-none gap-3 p-0 lg:grid-cols-3 lg:grid-rows-[repeat(5,auto)] lg:gap-x-0 lg:gap-y-0 lg:rounded-(--mkt-radius-panel) lg:bg-(--mkt-wash) lg:p-2">
          {plans.map((plan) => (
            <li
              key={plan.name}
              className={cn(
                "grid content-start rounded-(--mkt-radius-panel) p-6 sm:p-8 lg:row-span-5 lg:grid-rows-subgrid lg:rounded-[calc(var(--mkt-radius-panel)-0.5rem)]",
                plan.recommended
                  ? "bg-(--mkt-frame) shadow-[0_0_0_0.5px_var(--mkt-line-strong),0_4px_16px_-6px_rgb(0_0_0/0.1)]"
                  : "bg-(--mkt-wash) lg:bg-transparent"
              )}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h3 data-slot="plan-name" className="mkt-title text-(--mkt-ink)">
                  {plan.name}
                </h3>
                {plan.recommended && (
                  <p className="m-0 text-[0.875rem] leading-5 text-(--mkt-accent-ink) [font-weight:500]">
                    {plan.recommended}
                  </p>
                )}
              </div>

              <p className="mkt-body mt-1.5 max-w-[22rem] [font-size:0.9375rem]">
                {plan.description}
              </p>

              <div className="mt-8">
                <p className="m-0 flex items-baseline gap-2">
                  <span className="text-[3rem] leading-[3.25rem] tracking-[-0.05em] text-(--mkt-ink) tabular-nums [font-weight:500]">
                    {money.format(billing === "yearly" ? plan.yearly : plan.monthly)}
                  </span>
                  {plan.unit && (
                    <span className="mkt-meta">per {plan.unit}, a month</span>
                  )}
                </p>
                <p className="mkt-meta mt-1 tabular-nums" aria-live="polite">
                  {basis(plan)}
                </p>
              </div>

              <div className="mt-6">
                <Button
                  size="lg"
                  variant={plan.action.variant ?? (plan.recommended ? "default" : "outline")}
                  className="w-full [font-size:0.9375rem]"
                  render={<a href={plan.action.href} />}
                >
                  {plan.action.label}
                  <span className="sr-only">, {plan.name} plan</span>
                </Button>
              </div>

              <div className="mt-8">
                {plan.includes && <p className="mkt-meta mb-3">{plan.includes}</p>}
                <ul className="m-0 grid list-none gap-2.5 p-0">
                  {plan.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex gap-2.5 text-[0.9375rem] leading-6 tracking-[-0.008em] text-(--mkt-ink)"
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
          ))}
        </ul>

        {note && <p className="mkt-meta mt-5">{note}</p>}
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { PricingPlan, PricingThreePlansProps }
