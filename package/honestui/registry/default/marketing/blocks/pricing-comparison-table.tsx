"use client"

import * as React from "react"
import {
  Check as CheckIcon,
  ChevronDown as ChevronDownIcon,
  Minus as MinusIcon,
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
import { Switch } from "@/registry/default/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/registry/default/ui/toggle-group"

interface ComparisonPlan {
  name: string
  /** Price a month, billed monthly. Leave out for a quoted price. */
  monthly?: number
  /** Price a month, billed yearly. */
  yearly?: number
  /** What one price covers, such as "seat". */
  unit?: string
  /** Shown where a price would be, when there is none. */
  quote?: string
  action: MarketingAction
  /** A short label, such as "Most teams". Marks the plan with an accent rule. */
  recommended?: string
}

/** `true` is a check, `false` a dash, and text is shown as written. */
type ComparisonValue = boolean | string

interface ComparisonGroup {
  label: string
  rows: { feature: string; values: ComparisonValue[] }[]
}

interface PricingComparisonTableProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Two to four. Values in each row follow this order. */
  plans?: ComparisonPlan[]
  groups?: ComparisonGroup[]
  defaultBilling?: Billing
  yearlyNote?: string
  /** Space above the sticky plan row, for a fixed site header. */
  stickyOffset?: string
  note?: React.ReactNode
  /** Shows a switch that hides the rows where every plan is the same. */
  differencesToggle?: boolean
  currency?: string
  locale?: string
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_PLANS: ComparisonPlan[] = [
  {
    name: "Team",
    monthly: 12,
    yearly: 10,
    unit: "seat",
    action: { label: "Start free trial", href: "#trial" },
  },
  {
    name: "Business",
    monthly: 24,
    yearly: 20,
    unit: "seat",
    action: { label: "Start free trial", href: "#trial" },
    recommended: "Most teams",
  },
  {
    name: "Enterprise",
    quote: "Custom",
    action: { label: "Talk to sales", href: "#sales" },
  },
]

const DEFAULT_GROUPS: ComparisonGroup[] = [
  {
    label: "Approvals",
    rows: [
      { feature: "Approval chains", values: ["Up to 3 steps", "Unlimited", "Unlimited"] },
      { feature: "Parallel reviewers", values: [true, true, true] },
      { feature: "Conditional routing", values: [false, true, true] },
      { feature: "Deadlines and reminders", values: [true, true, true] },
      { feature: "Delegation while away", values: [false, true, true] },
    ],
  },
  {
    label: "Documents",
    rows: [
      { feature: "Version history", values: ["90 days", "Unlimited", "Unlimited"] },
      { feature: "Redline compare", values: [true, true, true] },
      { feature: "Templates", values: ["10", "Unlimited", "Unlimited"] },
      { feature: "Bulk export", values: [false, true, true] },
      { feature: "Retention policies", values: [false, false, true] },
    ],
  },
  {
    label: "Security",
    rows: [
      { feature: "Single sign-on (SAML)", values: [false, true, true] },
      { feature: "SCIM provisioning", values: [false, false, true] },
      { feature: "Audit log", values: ["30 days", "1 year", "Unlimited"] },
      { feature: "Data residency", values: [false, false, "EU or US"] },
    ],
  },
  {
    label: "Support",
    rows: [
      { feature: "Help center and email", values: [true, true, true] },
      { feature: "First response", values: ["2 business days", "1 business day", "4 hours"] },
      { feature: "Onboarding", values: ["Self-serve", "Guided", "Named manager"] },
      { feature: "Uptime agreement", values: [false, "99.9%", "99.95%"] },
    ],
  },
]

function Value({ value }: { value: ComparisonValue }) {
  if (value === true) {
    return (
      <>
        <CheckIcon aria-hidden="true" className="size-4.5 text-(--mkt-ink)" />
        <span className="sr-only">Included</span>
      </>
    )
  }
  if (value === false) {
    return (
      <>
        <MinusIcon aria-hidden="true" className="size-4 text-(--mkt-ink-faint)" />
        <span className="sr-only">Not included</span>
      </>
    )
  }
  return <span className="text-(--mkt-ink)">{value}</span>
}

/**
 * A full comparison under a plan row that stays in view while the table
 * scrolls. Groups fold, the column under the pointer is banded, a switch
 * hides every row the plans share, and on a phone one plan at a time sits
 * against the feature names.
 */
export function PricingComparisonTable({
  title = "Compare every plan.",
  description = "Every plan includes unlimited documents and guests. Pay for the people who approve.",
  plans = DEFAULT_PLANS,
  groups = DEFAULT_GROUPS,
  defaultBilling = "yearly",
  yearlyNote = "2 months free",
  stickyOffset = "0px",
  note = "Example plans and prices, before tax.",
  differencesToggle = true,
  currency = "EUR",
  locale = "en-IE",
  id,
  className,
}: PricingComparisonTableProps) {
  const titleId = React.useId()
  const baseId = React.useId()
  const [billing, setBilling] = React.useState<Billing>(defaultBilling)
  const [open, setOpen] = React.useState<Record<string, boolean>>({})
  const [hovered, setHovered] = React.useState<number | null>(null)
  const recommendedIndex = plans.findIndex((plan) => plan.recommended)
  const [selection, setMobilePlan] = React.useState(Math.max(recommendedIndex, 0))

  const money = React.useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }),
    [currency, locale]
  )

  const mobilePlan = Math.min(selection, plans.length - 1)
  const isOpen = (label: string) => open[label] ?? true
  const switchId = React.useId()
  const [onlyDifferences, setOnlyDifferences] = React.useState(false)
  if (!plans.length) return null
  const differs = (values: ComparisonValue[]) =>
    values.slice(0, plans.length).some((value) => value !== values[0])
  const sameCount = groups.reduce(
    (sum, group) => sum + group.rows.filter((row) => !differs(row.values)).length,
    0
  )
  const filterable = differencesToggle && sameCount > 0 && plans.length > 1 && groups.some((group) => group.rows.some((row) => differs(row.values)))
  const shownGroups = filterable && onlyDifferences
    ? groups
        .map((group) => ({ ...group, rows: group.rows.filter((row) => differs(row.values)) }))
        .filter((group) => group.rows.length > 0)
    : groups

  const differencesSwitch = (where: string) =>
    filterable ? (
      <label
        htmlFor={`${switchId}-${where}`}
        className="flex w-fit cursor-pointer items-center gap-3 text-[0.9375rem] leading-6 tracking-[-0.008em] text-(--mkt-ink) [font-weight:500]"
      >
        <Switch
          id={`${switchId}-${where}`}
          checked={onlyDifferences}
          onCheckedChange={(checked) => setOnlyDifferences(Boolean(checked))}
        />
        Only what differs
      </label>
    ) : null

  const table = (columns: number[], variant: "full" | "single") => (
    <table
      className="w-full table-fixed border-separate border-spacing-0 text-[1rem] leading-6 tracking-[-0.01em]"
      onMouseLeave={() => setHovered(null)}
    >
      <caption className="sr-only">
        {variant === "full" ? "Plans compared feature by feature" : `${plans[columns[0]]?.name} plan features`}
      </caption>
      <colgroup>
        <col className={variant === "full" ? "w-[31%]" : "w-[55%]"} />
        {columns.map((column) => (
          <col key={column} />
        ))}
      </colgroup>

      <thead>
        <tr>
          {variant === "full" && (
            <td
              className="sticky z-10 border-b border-(--mkt-line) bg-(--mkt-paper) align-bottom"
              style={{ top: stickyOffset }}
            >
              <span className="flex flex-col items-start gap-3 pb-5">
                {differencesSwitch("full")}
                <span className="mkt-meta block min-h-5 tabular-nums" aria-live="polite">
                  {filterable && onlyDifferences ? `${sameCount} shared rows hidden` : ""}
                </span>
              </span>
            </td>
          )}
          {columns.map((column) => {
            const plan = plans[column]
            const annual = plan.monthly === undefined || (billing === "yearly" && plan.yearly !== undefined)
            const price = annual ? plan.yearly : plan.monthly
            return (
              <th
                key={plan.name}
                scope="col"
                colSpan={variant === "single" ? 2 : undefined}
                onMouseEnter={() => setHovered(column)}
                className={cn(
                  "sticky z-10 border-b border-(--mkt-line) bg-(--mkt-paper) px-4 pt-5 pb-5 text-start align-top font-normal transition-colors duration-150 ease-(--mkt-ease) motion-reduce:transition-none lg:px-5",
                  variant === "full" && hovered === column && "bg-(--mkt-wash)",
                  variant === "single" && "px-0 lg:px-0"
                )}
                style={{ top: stickyOffset }}
              >
                <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span className="text-[1.0625rem] leading-6 tracking-[-0.016em] text-(--mkt-ink) [font-weight:500]">
                    {plan.name}
                  </span>
                  {plan.recommended && (
                    <span className="text-[0.875rem] leading-5 text-(--mkt-accent-ink) [font-weight:500]">
                      {plan.recommended}
                    </span>
                  )}
                </span>
                <span className="mt-3 flex flex-wrap items-baseline gap-x-1.5">
                  <span className="text-[clamp(1.875rem,1.5rem+1vw,2.5rem)] leading-[1.1] tracking-[-0.045em] text-(--mkt-ink) tabular-nums [font-weight:500]">
                    {price !== undefined ? money.format(price) : plan.quote}
                  </span>
                  {price !== undefined && plan.unit && (
                    <span className="mkt-meta">/ {plan.unit}</span>
                  )}
                </span>
                <span className="mkt-meta mt-1 block min-h-5 truncate tabular-nums" aria-live="polite">
                  {price === undefined
                    ? "Billed yearly, by contract"
                    : annual
                      ? `${money.format(price * 12)} a year`
                      : "Billed monthly"}
                </span>
                <Button
                  size="lg"
                  variant={plan.recommended ? "default" : "outline"}
                  className="mt-5 h-auto min-h-11 w-full whitespace-normal px-2 py-2 text-center [font-size:0.9375rem] [overflow-wrap:anywhere]"
                  render={<a href={plan.action.href} />}
                >
                  {plan.action.label}
                  <span className="sr-only">, {plan.name} plan</span>
                </Button>
              </th>
            )
          })}
        </tr>
      </thead>

      {shownGroups.map((group, groupIndex) => {
        const expanded = isOpen(group.label)
        const rowsId = `${baseId}-${variant}-${groupIndex}`
        return (
          <React.Fragment key={group.label}>
            <tbody>
              <tr>
                <th
                  scope="colgroup"
                  colSpan={columns.length + 1}
                  className="border-b border-(--mkt-line) p-0 text-start font-normal"
                >
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={rowsId}
                    onClick={() =>
                      setOpen((current) => ({ ...current, [group.label]: !expanded }))
                    }
                    className="group/fold flex w-full cursor-pointer items-center gap-2.5 pt-10 pb-3 text-start text-[1.125rem] leading-6 tracking-[-0.016em] text-(--mkt-ink) outline-none [font-weight:500] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2"
                  >
                    {group.label}
                    <ChevronDownIcon
                      aria-hidden="true"
                      className={cn(
                        "ms-auto size-4 text-(--mkt-ink-soft) transition-[transform,color] duration-300 ease-(--mkt-ease) group-hover/fold:text-(--mkt-ink) motion-reduce:transition-none",
                        !expanded && "-rotate-90"
                      )}
                    />
                  </button>
                </th>
              </tr>
            </tbody>
            <tbody id={rowsId} hidden={!expanded}>
              {group.rows.map((row) => (
                <tr key={row.feature}>
                  <th
                    scope="row"
                    className="border-b border-(--mkt-line) py-3 pe-4 text-start font-normal text-(--mkt-ink-soft)"
                  >
                    {row.feature}
                  </th>
                  {columns.map((column) => (
                    <td
                      key={column}
                      onMouseEnter={() => setHovered(column)}
                      className={cn(
                        "border-b border-(--mkt-line) px-4 py-3 align-middle tabular-nums transition-colors duration-150 ease-(--mkt-ease) motion-reduce:transition-none lg:px-5 [&>svg]:inline-block",
                        variant === "full" && hovered === column && "bg-(--mkt-wash)",
                        variant === "single" && "px-0 lg:px-0"
                      )}
                    >
                      <Value value={row.values[column]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </React.Fragment>
        )
      })}
    </table>
  )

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

        <div className="mt-(--mkt-head-gap) hidden md:block">
          {table(
            plans.map((_, index) => index),
            "full"
          )}
        </div>

        <div className="mt-(--mkt-head-gap) md:hidden">
          <ToggleGroup
            aria-label="Plan to show"
            value={[String(mobilePlan)]}
            onValueChange={(value) => {
              if (value[0] !== undefined) setMobilePlan(Number(value[0]))
            }}
            size="lg"
            className="mb-2 grid w-full overflow-x-auto"
            style={{ gridTemplateColumns: `repeat(${plans.length}, minmax(5rem, 1fr))` }}
          >
            {plans.map((plan, index) => (
              <ToggleGroupItem key={plan.name} value={String(index)} className="h-auto min-h-11 w-full whitespace-normal [overflow-wrap:anywhere]">
                {plan.name}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          {filterable && (
            <div className="mt-5 mb-6 flex items-center justify-between gap-4">
              {differencesSwitch("single")}
              {onlyDifferences && (
                <span className="mkt-meta tabular-nums">{sameCount} hidden</span>
              )}
            </div>
          )}
          {table([mobilePlan], "single")}
        </div>

        {note && <p className="mkt-meta mt-6">{note}</p>}
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { ComparisonGroup, ComparisonPlan, ComparisonValue, PricingComparisonTableProps }
