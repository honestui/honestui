"use client"

import * as React from "react"
import {
  Check as CheckIcon,
  ChevronDown as ChevronDownIcon,
  Minus as MinusIcon,
  Search,
  X,
} from "honestui/icons"

import { PlanMark } from "@/registry/default/blocks/components/plan-mark"
import { cn } from "@/lib/utils"
import { BillingToggle, type Billing } from "@/registry/default/marketing/foundation/billing-toggle"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingAction } from "@/registry/default/marketing/foundation/types"
import { Button } from "@/registry/default/ui/button"
import { Switch } from "@/registry/default/ui/switch"
import { Input } from "@/registry/default/ui/input"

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

export const COMPARISON_PLANS: ComparisonPlan[] = [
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
    recommended: "Popular",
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
        <CheckIcon aria-hidden="true" className="size-5 text-(--mkt-accent-ink) [stroke-width:1.9]" />
        <span className="sr-only">Included</span>
      </>
    )
  }
  if (value === false) {
    return (
      <>
        <MinusIcon aria-hidden="true" className="size-4 text-(--mkt-ink-soft)" />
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
  title = "Compare plans.",
  description = "Unlimited documents and guests on every plan.",
  plans = COMPARISON_PLANS,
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
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }),
    [currency, locale]
  )

  const mobilePlan = Math.min(selection, plans.length - 1)
  const [search, setSearch] = React.useState("")
  const input = React.useRef<HTMLInputElement>(null)
  const query = search.trim().toLocaleLowerCase(locale)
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
  const filterable =
    differencesToggle &&
    sameCount > 0 &&
    plans.length > 1 &&
    groups.some((group) => group.rows.some((row) => differs(row.values)))
  const shownGroups = groups.flatMap((group) => {
    const rows = group.rows.filter((row) => {
      if (filterable && onlyDifferences && !differs(row.values)) return false
      return !query || `${group.label} ${row.feature}`.toLocaleLowerCase(locale).includes(query)
    })
    return rows.length ? [{ ...group, rows }] : []
  })
  const total = shownGroups.reduce((sum, group) => sum + group.rows.length, 0)

  const mobileOnly = plans.length > 3 ? "xl:hidden" : "lg:hidden"
  const desktopOnly = plans.length > 3 ? "hidden xl:block" : "hidden lg:block"

  function planHeader(plan: ComparisonPlan, column: number, compact: boolean) {
    const annual = plan.monthly === undefined || (billing === "yearly" && plan.yearly !== undefined)
    const price = annual ? plan.yearly : plan.monthly
    return (
      <div className={cn("flex h-full min-w-0 flex-col", compact && "gap-2")}>
        <div className="flex flex-wrap items-center gap-2">
          <PlanMark
            tier={column + 1}
            className={cn("size-7 shrink-0", plan.recommended && "text-(--mkt-accent-ink)")}
          />
          {compact ? (
            <label className="relative inline-flex min-h-11 min-w-0 flex-1 items-center">
              <span className="sr-only">Plan to show</span>
              <select
                value={mobilePlan}
                onChange={(event) => setMobilePlan(Number(event.target.value))}
                className="h-11 w-full min-w-0 cursor-pointer appearance-none rounded-xl border border-(--mkt-line-strong) bg-(--mkt-frame) ps-3 pe-8 text-base font-medium text-(--mkt-ink) focus-visible:[outline:var(--hui-focus-ring)]"
              >
                {plans.map((p, index) => (
                  <option key={p.name} value={index}>
                    {p.name}
                  </option>
                ))}
              </select>
              <ChevronDownIcon aria-hidden="true" className="pointer-events-none absolute end-3 size-4" />
            </label>
          ) : (
            <>
              <span className="text-lg font-medium tracking-tight">{plan.name}</span>
              {plan.recommended && (
                <span className="ms-auto rounded-full bg-(--mkt-accent-wash) px-2 py-1 text-[0.8125rem] leading-4 font-medium text-(--mkt-accent-ink)">
                  {plan.recommended}
                </span>
              )}
            </>
          )}
        </div>
        <div
          className={cn(
            "flex min-w-0 flex-col justify-between gap-4",
            compact ? "flex-row flex-wrap items-center gap-x-2 gap-y-2" : "mt-3"
          )}
        >
          <div aria-live="polite" className="min-w-0">
            <span className="flex flex-wrap items-baseline gap-x-1">
              <span
                className={cn(
                  "font-medium tracking-[-0.035em] tabular-nums",
                  compact ? "text-2xl" : "text-[2rem] leading-tight"
                )}
              >
                {price !== undefined ? money.format(price) : plan.quote}
              </span>
              {price !== undefined && (
                <span className="mkt-meta">{plan.unit ? `/ ${plan.unit} / mo` : "/ month"}</span>
              )}
            </span>
            <span className="mkt-meta mt-1 block tabular-nums">
              {price === undefined
                ? "Annual contract"
                : annual
                  ? `${money.format(price * 12)} per year`
                  : "Billed monthly"}
            </span>
          </div>
          <Button
            size="lg"
            variant={plan.action.variant ?? (plan.recommended ? "accent" : "outline")}
            className={cn(
              "min-h-11 max-w-full rounded-xl px-3 py-2 text-center text-[0.9375rem] whitespace-normal [overflow-wrap:anywhere]",
              !compact && "w-full"
            )}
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
      </div>
    )
  }

  function table(columns: number[], compact = false) {
    return (
      <table
        className="w-full table-fixed border-separate border-spacing-0 text-[0.9375rem] leading-snug tracking-[-0.006em] [overflow-wrap:anywhere]"
        onMouseLeave={() => setHovered(null)}
      >
        <caption className="sr-only">
          {compact ? `${plans[columns[0]].name} plan features` : "Plans compared feature by feature"}
        </caption>
        <colgroup>
          <col className={compact ? "w-[53%]" : "w-[28%]"} />
          {columns.map((column) => (
            <col key={column} />
          ))}
        </colgroup>

        <thead>
          <tr>
            {!compact && (
              <th
                scope="col"
                className="sticky z-10 rounded-ss-[18px] border-y border-s border-(--mkt-line) bg-(--mkt-frame) px-5 py-6 text-start align-bottom font-normal"
                style={{ top: stickyOffset }}
              >
                <span className="block text-2xl font-medium tracking-tight">
                  {total} {total === 1 ? "feature" : "features"}
                </span>
                <span className="mkt-meta mt-2 block">
                  Across {shownGroups.length} {shownGroups.length === 1 ? "category" : "categories"}
                </span>
              </th>
            )}
            {columns.map((column) => {
              const plan = plans[column]
              return (
                <th
                  key={plan.name}
                  scope="col"
                  colSpan={compact ? 2 : undefined}
                  onMouseEnter={() => setHovered(column)}
                  className={cn(
                    "sticky z-10 border-y border-s border-(--mkt-line) bg-(--mkt-frame) px-4 py-5 text-start align-top font-normal last:rounded-se-[18px] last:border-e motion-safe:transition-colors",
                    compact && "rounded-ss-[18px] p-3",
                    !compact && hovered === column && "bg-(--mkt-wash)",
                    plan.recommended && "bg-[#f0f5ff] dark:bg-[#172239]"
                  )}
                  style={{ top: stickyOffset }}
                >
                  {planHeader(plan, column, compact)}
                </th>
              )
            })}
          </tr>
        </thead>
        {shownGroups.map((group, index) => {
          const expanded = isOpen(group.label)
          const rowsId = `${baseId}-${compact ? "mobile" : "wide"}-${index}`
          return (
            <React.Fragment key={group.label}>
              <tbody>
                <tr>
                  <th
                    colSpan={columns.length + 1}
                    className="border-x border-b border-(--mkt-line) bg-(--mkt-wash) p-0 text-start"
                  >
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={rowsId}
                      onClick={() => setOpen((current) => ({ ...current, [group.label]: !expanded }))}
                      className="flex min-h-13 w-full cursor-pointer items-center gap-3 px-3 py-3 text-start text-base font-medium hover:text-(--mkt-accent-ink) focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[-3px] sm:px-5"
                    >
                      {group.label}
                      <span
                        aria-hidden="true"
                        className="text-sm font-normal text-(--mkt-ink-soft) tabular-nums"
                      >
                        {group.rows.length}
                      </span>
                      <ChevronDownIcon
                        aria-hidden="true"
                        className={cn(
                          "ms-auto size-4 text-(--mkt-ink-soft) motion-safe:transition-transform",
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
                      onMouseEnter={() => setHovered(null)}
                      className="border-b border-s border-(--mkt-line) px-3 py-4 text-start font-normal text-(--mkt-ink-soft) sm:px-5"
                    >
                      {row.feature}
                    </th>
                    {columns.map((column) => (
                      <td
                        key={column}
                        onMouseEnter={() => setHovered(column)}
                        className={cn(
                          "border-b border-s border-(--mkt-line) px-3 py-4 align-middle tabular-nums last:border-e sm:px-4 motion-safe:transition-colors",
                          !compact && plans[column].recommended && "bg-[#f0f5ff]/60 dark:bg-[#172239]/50",
                          !compact && hovered === column && "bg-(--mkt-wash)"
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
  }

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="flex flex-col gap-x-10 gap-y-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading titleId={titleId} title={title} description={description} />
          <BillingToggle
            value={billing}
            onValueChange={setBilling}
            yearlyNote={yearlyNote}
            className="self-start md:self-auto"
          />
        </div>

        <div className="mt-(--mkt-head-gap) mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute start-3 top-1/2 z-1 size-4 -translate-y-1/2 text-(--mkt-ink-soft)"
            />
            <Input
              ref={input}
              aria-label="Search features"
              placeholder="Search features"
              size="lg"
              className="rounded-xl [&_input]:px-9"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
                setOpen({})
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") setSearch("")
              }}
            />
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearch("")
                  input.current?.focus()
                }}
                className="absolute inset-y-0 end-0 grid w-10 cursor-pointer place-items-center rounded-lg focus-visible:[outline:var(--hui-focus-ring)]"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            )}
          </div>
          <span role="status" className="sr-only">
            {total} {total === 1 ? "feature" : "features"} shown
          </span>
          {filterable && (
            <label
              htmlFor={switchId}
              className="flex min-h-11 w-fit cursor-pointer items-center gap-3 text-[0.9375rem] font-medium"
            >
              <Switch
                id={switchId}
                checked={onlyDifferences}
                onCheckedChange={(value) => setOnlyDifferences(Boolean(value))}
              />
              Only what differs
            </label>
          )}
        </div>

        {total > 0 ? (
          <>
            <div className={desktopOnly}>{table(plans.map((_, index) => index))}</div>
            <div className={mobileOnly}>{table([mobilePlan], true)}</div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-4 rounded-[20px] border border-(--mkt-line) px-5 py-12 text-center">
            <p className="text-lg font-medium">No matching features</p>
            <Button
              variant="outline"
              onClick={() => {
                setSearch("")
                setOnlyDifferences(false)
                input.current?.focus()
              }}
            >
              Clear filters
            </Button>
          </div>
        )}
        {note && <p className="mkt-meta mt-5">{note}</p>}
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { ComparisonGroup, ComparisonPlan, ComparisonValue, PricingComparisonTableProps }
