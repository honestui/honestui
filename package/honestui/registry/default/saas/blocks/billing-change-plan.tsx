"use client";

import * as React from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  LoaderCircle,
  Minus,
  Plus,
  X,
} from "honestui/icons";
import { AnimatePresence, motion, MotionConfig } from "motion/react";

import { cn } from "@/lib/utils";
import { Button } from "@/registry/default/ui/button";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/registry/default/ui/collapsible";
import { Field, FieldLabel } from "@/registry/default/ui/field";
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/registry/default/ui/number-field";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/default/ui/toggle-group";

/* -------------------------------------------------------------------------------------------------
 * Data shapes
 * -----------------------------------------------------------------------------------------------*/

type PlanId = "free" | "team" | "business" | "enterprise";
type Period = "monthly" | "yearly";

interface Plan {
  id: PlanId;
  name: string;
  summary: string;
  /** Price of one seat for one month, by how it is billed. Null for plans priced by contract. */
  price: { monthly: number; yearly: number } | null;
  /** The most people the plan allows. */
  seatLimit?: number;
}

interface PlanFeature {
  id: string;
  label: string;
  /** What each plan offers. False or missing reads as not included. */
  values: Partial<Record<PlanId, string | boolean>>;
  /** What this means for the workspace today, such as "6 rules run today". */
  note?: string;
  /** What the workspace gets on a plan that offers more. */
  gainNote?: string;
  /** What the workspace loses on a plan that offers less. */
  lossNote?: string;
}

interface Subscription {
  plan: PlanId;
  period: Period;
  seats: number;
}

/** The current billing period. Dates are ISO. */
interface BillingCycle {
  start: string;
  end: string;
  today: string;
}

/* -------------------------------------------------------------------------------------------------
 * Example data: Harrow Legal on Team, monthly, 14 seats. Monday 7 December 2026.
 * -----------------------------------------------------------------------------------------------*/

const PLANS: Plan[] = [
  {
    id: "free",
    name: "Free",
    summary: "For trying Recto with a few people.",
    price: { monthly: 0, yearly: 0 },
    seatLimit: 3,
  },
  {
    id: "team",
    name: "Team",
    summary: "Approval rules and Slack for a growing team.",
    price: { monthly: 15, yearly: 12 },
  },
  {
    id: "business",
    name: "Business",
    summary: "Single sign-on, custom roles, a full audit log.",
    price: { monthly: 29, yearly: 24 },
  },
  {
    id: "enterprise",
    name: "Enterprise",
    summary: "Your own region, SCIM, and a contract that fits.",
    price: null,
  },
];

const FEATURES: PlanFeature[] = [
  {
    id: "people",
    label: "People",
    values: {
      free: "Up to 3",
      team: "No limit",
      business: "No limit",
      enterprise: "No limit",
    },
    note: "11 people and 1 invite today",
    lossNote: "9 people would lose access first",
  },
  {
    id: "signatures",
    label: "Signatures a month",
    values: {
      free: "25",
      team: "1,000",
      business: "2,500",
      enterprise: "Agreed with you",
    },
    note: "On track for 1,383 this month",
    gainNote: "No extra charges at this month’s pace",
    lossNote: "Requests pause after 25",
  },
  {
    id: "rules",
    label: "Approval rules",
    values: {
      team: "Several steps",
      business: "Several steps",
      enterprise: "Several steps",
    },
    note: "6 rules run today",
    lossNote: "Your 6 rules stop running",
  },
  {
    id: "slack",
    label: "Slack notifications",
    values: { team: true, business: true, enterprise: true },
    note: "Posting to #legal-ops and 2 more channels",
    lossNote: "3 channels go quiet",
  },
  {
    id: "audit",
    label: "Audit log",
    values: {
      free: "30 days",
      team: "12 months",
      business: "No limit",
      enterprise: "No limit",
    },
    note: "19 months of history so far",
    gainNote: "All 19 months come back into view",
    lossNote: "Older entries are hidden, not deleted",
  },
  {
    id: "sso",
    label: "Single sign-on with SAML",
    values: { business: true, enterprise: true },
    note: "Everyone signs in with Google today",
    gainNote: "Sign in through Harrow’s Okta",
    lossNote: "People sign in with Google again",
  },
  {
    id: "roles",
    label: "Custom roles",
    values: { business: true, enterprise: true },
    note: "3 built-in roles in use",
    gainNote: "Make a Signer role for Sales",
  },
  {
    id: "api",
    label: "API",
    values: {
      team: "Read only",
      business: "Read and write",
      enterprise: "Read and write",
    },
    note: "Salesforce sync reads 7,900 calls a month",
    gainNote: "Salesforce can write signed status back",
    lossNote: "Salesforce sync stops",
  },
  {
    id: "support",
    label: "Support",
    values: {
      free: "Help centre",
      team: "Next working day",
      business: "Within 4 hours",
      enterprise: "A named manager",
    },
  },
  {
    id: "region",
    label: "Where data is kept",
    values: {
      free: "EU or US",
      team: "EU or US",
      business: "EU or US",
      enterprise: "Any region",
    },
    note: "EU today",
  },
];

const CURRENT: Subscription = { plan: "team", period: "monthly", seats: 14 };
const CYCLE: BillingCycle = {
  start: "2026-12-01",
  end: "2026-12-31",
  today: "2026-12-07",
};

/* -------------------------------------------------------------------------------------------------
 * Tokens and formatting
 * -----------------------------------------------------------------------------------------------*/

const TOKENS =
  "[--caution:#a85400] [--card:0_0_0_1px_rgb(15_23_42/0.08),0_2px_4px_rgb(15_23_42/0.04),0_16px_32px_-24px_rgb(15_23_42/0.18)] [--float:0_0_0_0.5px_rgb(0_0_0/0.09),0_2px_6px_rgb(0_0_0/0.05),0_16px_40px_-12px_rgb(0_0_0/0.2)] [--rule:rgb(0_0_0/0.08)] [--wash:#f5f5f6] [--stage:#f5f5f6] [--sheet:#ffffff] [--fold:#e9e9eb] [--gain:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_7%,var(--hui-color-background-base-primary))] [--loss:color-mix(in_oklch,#a85400_7%,var(--hui-color-background-base-primary))] [--bar:#1b1b1d] [--bar-ink:#ffffff] [--bar-hover:rgb(255_255_255/0.1)] dark:[--caution:#ffb454] dark:[--card:inset_0_0_0_1px_rgb(255_255_255/0.1),0_4px_12px_-4px_rgb(0_0_0/0.28)] dark:[--float:inset_0_0_0_0.5px_rgb(255_255_255/0.14),0_16px_40px_-12px_rgb(0_0_0/0.7)] dark:[--rule:rgb(255_255_255/0.09)] dark:[--wash:#1e1e20] dark:[--stage:#1b1b1d] dark:[--sheet:#232325] dark:[--fold:#2e2e31] dark:[--gain:color-mix(in_oklch,var(--hui-color-background-accent-emphasis)_14%,var(--hui-color-background-base-primary))] dark:[--loss:color-mix(in_oklch,#ffb454_10%,var(--hui-color-background-base-primary))] dark:[--bar:#2b2b2e]";

const SECONDARY =
  "text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]";
const BAR_BUTTON =
  "text-[var(--bar-ink)] no-underline hover:bg-[var(--bar-hover)] hover:no-underline hover:text-[var(--bar-ink)] focus-visible:[outline-color:var(--bar-ink)]";

const moneyFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
const wholeMoney = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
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
];

function money(value: number) {
  return moneyFormat.format(value).replace("-", "−");
}

function cents(value: number) {
  return Math.round(value * 100) / 100;
}

function parseDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function toIso(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function addDays(iso: string, days: number) {
  const date = parseDate(iso);
  date.setDate(date.getDate() + days);
  return toIso(date);
}

function shortDate(iso: string, year = false) {
  const date = parseDate(iso);
  return `${date.getDate()} ${MONTHS[date.getMonth()].slice(0, 3)}${year ? ` ${date.getFullYear()}` : ""}`;
}

function longDate(iso: string, year = false) {
  const date = parseDate(iso);
  return `${date.getDate()} ${MONTHS[date.getMonth()]}${year ? ` ${date.getFullYear()}` : ""}`;
}

function planLabel(plan: Plan, period: Period) {
  return plan.price && plan.price.monthly > 0
    ? `${plan.name}, ${period}`
    : plan.name;
}

/** Dollars in the ink, cents a step back: the house way of setting money large. */
function Money({ value, className }: { value: number; className?: string }) {
  const [whole, fraction] = money(value).split(".");
  return (
    <span className={cn("tabular-nums", className)}>
      {whole}
      <span className="text-[0.62em] tracking-[-0.01em] text-[var(--hui-color-foreground-base-secondary)]">
        .{fraction}
      </span>
    </span>
  );
}

/* -------------------------------------------------------------------------------------------------
 * The statement sheet, shared by the billing blocks
 * -----------------------------------------------------------------------------------------------*/

interface SheetLine {
  key: string;
  label: string;
  detail?: string;
  quantity?: number;
  unitPrice?: number;
  amount: number;
}

function RectoMark() {
  return (
    <span className="flex items-center gap-1.5 text-[14px] leading-5 font-semibold tracking-[-0.01em]">
      <svg
        aria-hidden="true"
        viewBox="0 0 14 16"
        className="h-4 w-3.5"
        fill="none"
      >
        <path
          d="M2 .75h7l4.25 4.25v8.25c0 1.1-.9 2-2 2H2c-1.1 0-2-.9-2-2V2.75c0-1.1.9-2 2-2Z"
          fill="currentColor"
        />
        <path
          d="M9 .75V3c0 1.1.9 2 2 2h2.25"
          stroke="var(--sheet)"
          strokeWidth="1"
        />
      </svg>
      Recto
    </span>
  );
}

/** A sheet of paper with a folded corner. */
function Sheet({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative rounded-[var(--hui-radius-3)] bg-[var(--sheet)] shadow-[var(--card)]",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="absolute -top-px -right-px size-[22px] bg-[var(--stage)] [clip-path:polygon(0_0,100%_0,100%_100%)]"
      />
      <span
        aria-hidden="true"
        className="absolute top-0 right-0 size-[21px] rounded-bl-[4px] bg-[var(--fold)] [clip-path:polygon(0_0,0_100%,100%_100%)]"
      />
      {children}
    </div>
  );
}

/** Lines stacked for a narrow column: label and amount, then quantity times unit. */
function SheetLines({
  lines,
  taxLabel,
  taxRate,
}: {
  lines: SheetLine[];
  taxLabel: string;
  taxRate: number;
}) {
  const subtotal = cents(lines.reduce((sum, line) => sum + line.amount, 0));
  const tax = cents(subtotal * taxRate);
  return (
    <dl className="m-0 text-[13px] leading-5">
      {lines.map((line) => (
        <div
          key={line.key}
          className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 border-t-[0.5px] border-[var(--rule)] py-2.5 motion-safe:animate-in motion-safe:fade-in-0"
        >
          <dt className="min-w-0">{line.label}</dt>
          <dd
            className={cn(
              "m-0 text-right tabular-nums",
              line.amount < 0 &&
                "text-[var(--hui-color-foreground-base-secondary)]",
            )}
          >
            {money(line.amount)}
          </dd>
          {/* The working spans both columns, so a date range never wraps on its own. */}
          {(line.detail || line.quantity !== undefined) && (
            <dd className="col-span-2 m-0 tabular-nums text-pretty text-[var(--hui-color-foreground-base-secondary)]">
              {line.quantity !== undefined && line.unitPrice !== undefined
                ? `${line.quantity} × ${money(line.unitPrice)}`
                : ""}
              {line.detail && (
                <>
                  {line.quantity !== undefined ? " · " : ""}
                  <span className="whitespace-nowrap">{line.detail}</span>
                </>
              )}
            </dd>
          )}
        </div>
      ))}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 border-t-[0.5px] border-[var(--rule)] pt-3 text-[var(--hui-color-foreground-base-secondary)]">
        <dt>Subtotal</dt>
        <dd className="m-0 text-right tabular-nums">{money(subtotal)}</dd>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 pt-1 text-[var(--hui-color-foreground-base-secondary)]">
        <dt>
          {taxLabel} {Math.round(taxRate * 100)}%
        </dt>
        <dd className="m-0 text-right tabular-nums">{money(tax)}</dd>
      </div>
    </dl>
  );
}

/* -------------------------------------------------------------------------------------------------
 * What a switch costs
 * -----------------------------------------------------------------------------------------------*/

interface Quote {
  kind: "same" | "now" | "later" | "contact" | "blocked";
  lines: SheetLine[];
  total: number;
  /** When the new price starts, and what it is. */
  next?: { date: string; amount: number; period: Period };
  /** Why the switch can't happen yet. */
  reason?: string;
}

function quote(
  plans: Plan[],
  current: Subscription,
  next: Subscription,
  cycle: BillingCycle,
  taxRate: number,
  inUse: number,
): Quote {
  const from = plans.find((plan) => plan.id === current.plan);
  const to = plans.find((plan) => plan.id === next.plan);
  if (!from?.price || !to) return { kind: "same", lines: [], total: 0 };
  if (!to.price) return { kind: "contact", lines: [], total: 0 };
  if (to.seatLimit && inUse > to.seatLimit) {
    return {
      kind: "blocked",
      lines: [],
      total: 0,
      reason: `${to.name} allows ${to.seatLimit} people. Remove ${inUse - to.seatLimit} from Members first.`,
    };
  }

  const rank = (id: PlanId) => plans.findIndex((plan) => plan.id === id);
  const periodDays =
    Math.round(
      (parseDate(cycle.end).getTime() - parseDate(cycle.start).getTime()) /
        86400000,
    ) + 1;
  const daysLeft =
    Math.round(
      (parseDate(cycle.end).getTime() - parseDate(cycle.today).getTime()) /
        86400000,
    ) + 1;
  const renew = addDays(cycle.end, 1);
  const seatYear = (plan: Plan) => (plan.price ? plan.price.yearly * 12 : 0);
  const unused = cents(
    ((current.period === "yearly" ? seatYear(from) : from.price.monthly) *
      daysLeft) /
      periodDays,
  );
  const samePlan = to.id === from.id;

  if (samePlan && next.period === current.period) {
    if (next.seats === current.seats)
      return { kind: "same", lines: [], total: 0 };
    const unit = cents(
      ((next.period === "yearly" ? seatYear(to) : to.price.monthly) *
        daysLeft) /
        periodDays,
    );
    const added = next.seats - current.seats;
    const lines: SheetLine[] =
      added > 0
        ? [
            {
              key: "seats",
              label: `${added === 1 ? "Seat" : "Seats"} added today`,
              quantity: added,
              unitPrice: unit,
              amount: cents(unit * added),
              detail: `${daysLeft} of ${periodDays} days`,
            },
          ]
        : [];
    const subtotal = cents(lines.reduce((sum, line) => sum + line.amount, 0));
    return {
      kind: added > 0 ? "now" : "later",
      lines,
      total: cents(subtotal * (1 + taxRate)),
      next: {
        date: renew,
        amount: cents(
          next.seats *
            (next.period === "yearly" ? seatYear(to) : to.price.monthly),
        ),
        period: next.period,
      },
    };
  }

  const upgrade =
    rank(to.id) > rank(from.id) ||
    (rank(to.id) === rank(from.id) && next.period === "yearly");
  if (!upgrade) {
    return {
      kind: "later",
      lines: [],
      total: 0,
      next: {
        date: renew,
        amount: cents(
          next.seats *
            (next.period === "yearly" ? seatYear(to) : to.price.monthly),
        ),
        period: next.period,
      },
    };
  }

  const credit: SheetLine = {
    key: "credit",
    label: `Unused ${from.name} time`,
    detail: `${daysLeft} of ${periodDays} days`,
    quantity: current.seats,
    unitPrice: -unused,
    amount: -cents(unused * current.seats),
  };

  if (next.period === "yearly") {
    const end = addDays(
      toIso(
        new Date(
          parseDate(cycle.today).getFullYear() + 1,
          parseDate(cycle.today).getMonth(),
          parseDate(cycle.today).getDate(),
        ),
      ),
      -1,
    );
    const lines: SheetLine[] = [
      {
        key: "plan",
        label: `${to.name}, yearly`,
        detail: `${shortDate(cycle.today)} – ${shortDate(end, true)}`,
        quantity: next.seats,
        unitPrice: seatYear(to),
        amount: cents(seatYear(to) * next.seats),
      },
      credit,
    ];
    const subtotal = cents(lines.reduce((sum, line) => sum + line.amount, 0));
    return {
      kind: "now",
      lines,
      total: cents(subtotal + cents(subtotal * taxRate)),
      next: {
        date: addDays(end, 1),
        amount: cents(seatYear(to) * next.seats),
        period: "yearly",
      },
    };
  }

  const unit = cents((to.price.monthly * daysLeft) / periodDays);
  const lines: SheetLine[] = [
    {
      key: "plan",
      label: `${to.name}, monthly`,
      detail: `${shortDate(cycle.today)} – ${shortDate(cycle.end)}`,
      quantity: next.seats,
      unitPrice: unit,
      amount: cents(unit * next.seats),
    },
    credit,
  ];
  const subtotal = cents(lines.reduce((sum, line) => sum + line.amount, 0));
  return {
    kind: "now",
    lines,
    total: cents(subtotal + cents(subtotal * taxRate)),
    next: {
      date: renew,
      amount: cents(to.price.monthly * next.seats),
      period: "monthly",
    },
  };
}

type Change = "gain" | "loss" | "same";

function featureValue(feature: PlanFeature, plan: PlanId) {
  return feature.values[plan] ?? false;
}

function compareFeature(
  plans: Plan[],
  feature: PlanFeature,
  from: PlanId,
  to: PlanId,
): Change {
  const a = featureValue(feature, from);
  const b = featureValue(feature, to);
  if (a === b) return "same";
  const rank = (id: PlanId) => plans.findIndex((plan) => plan.id === id);
  return rank(to) > rank(from) ? "gain" : "loss";
}

function ValueText({
  value,
  muted,
}: {
  value: string | boolean;
  muted?: boolean;
}) {
  if (value === true)
    return (
      <span
        className={
          muted
            ? "text-[var(--hui-color-foreground-base-secondary)]"
            : undefined
        }
      >
        Included
      </span>
    );
  if (value === false)
    return (
      <span className="text-[var(--hui-color-foreground-base-secondary)]">
        Not included
      </span>
    );
  return (
    <span
      className={
        muted ? "text-[var(--hui-color-foreground-base-secondary)]" : undefined
      }
    >
      {value}
    </span>
  );
}

/* -------------------------------------------------------------------------------------------------
 * The block
 * -----------------------------------------------------------------------------------------------*/

interface BillingChangePlanProps {
  plans?: Plan[];
  /** What each plan offers, with what it means for this workspace. */
  features?: PlanFeature[];
  /** The plan, billing cycle and seats today. */
  current?: Subscription;
  /** The current billing period. */
  cycle?: BillingCycle;
  /** What is picked first. Defaults to the next plan up, billed yearly. */
  defaultSelection?: Subscription;
  /** People and invites holding seats. Seats can't go lower. */
  inUse?: number;
  workspace?: string;
  taxRate?: number;
  taxLabel?: string;
  /** The card that pays, as shown to people. */
  paymentMethod?: string;
  /** Called to make the switch. Resolve when it is done. */
  onConfirm?: (next: Subscription, dueToday: number) => Promise<void> | void;
  /** Where "Talk to us" goes for plans without a price. */
  contactHref?: string;
  className?: string;
}

function BillingChangePlan({
  plans = PLANS,
  features = FEATURES,
  current: initialCurrent = CURRENT,
  cycle = CYCLE,
  defaultSelection,
  inUse = 12,
  workspace = "Harrow Legal",
  taxRate = 0.2,
  taxLabel = "VAT",
  paymentMethod = "Visa ending 4242",
  onConfirm,
  contactHref = "mailto:sales@recto.app",
  className,
}: BillingChangePlanProps) {
  const titleId = React.useId();
  const plansId = React.useId();
  const diffId = React.useId();
  const receiptId = React.useId();
  const [current, setCurrent] = React.useState(initialCurrent);
  const nextUp =
    plans[plans.findIndex((plan) => plan.id === initialCurrent.plan) + 1]?.id ??
    initialCurrent.plan;
  const [selection, setSelection] = React.useState<Subscription>(
    defaultSelection ?? {
      plan: nextUp,
      period: "yearly",
      seats: initialCurrent.seats,
    },
  );
  const [status, setStatus] = React.useState<"idle" | "working" | "done">(
    "idle",
  );
  const [confirmError, setConfirmError] = React.useState(false);
  const [notice, setNotice] = React.useState("");

  const from = plans.find((plan) => plan.id === current.plan) ?? plans[0];
  const to = plans.find((plan) => plan.id === selection.plan) ?? plans[0];
  const result = quote(plans, current, selection, cycle, taxRate, inUse);
  const changes = features.map((feature) => ({
    feature,
    change: compareFeature(plans, feature, current.plan, selection.plan),
  }));
  const gains = changes.filter((item) => item.change === "gain");
  const losses = changes.filter((item) => item.change === "loss");
  const same = changes.filter((item) => item.change === "same");
  const yearlySaving = to.price
    ? (to.price.monthly - to.price.yearly) * 12 * selection.seats
    : 0;
  const bestSaving = Math.max(
    ...plans.map((plan) =>
      plan.price && plan.price.monthly
        ? Math.round(
            ((plan.price.monthly - plan.price.yearly) / plan.price.monthly) *
              100,
          )
        : 0,
    ),
  );
  const renewMonth = MONTHS[parseDate(addDays(cycle.end, 1)).getMonth()];

  const pick = (patch: Partial<Subscription>) => {
    if (status === "working") return;
    setNotice("");
    setConfirmError(false);
    setStatus("idle");
    setSelection((value) => ({ ...value, ...patch }));
  };

  const confirm = async () => {
    if (status !== "idle") return;
    setStatus("working");
    setConfirmError(false);
    try {
      await (onConfirm
        ? onConfirm(selection, result.total)
        : new Promise((resolve) => setTimeout(resolve, 900)));
    } catch {
      setStatus("idle");
      setConfirmError(true);
      return;
    }
    setStatus("done");
    setNotice(
      result.kind === "later"
        ? `${planLabel(to, selection.period)} starts on 1 ${renewMonth}.`
        : `${workspace} is on ${planLabel(to, selection.period)}. ${money(result.total)} charged to ${paymentMethod}.`,
    );
    if (result.kind === "now") setCurrent(selection);
  };

  const headline =
    selection.plan === current.plan
      ? selection.period === current.period
        ? selection.seats === current.seats
          ? `This is ${workspace}’s plan today.`
          : `Same plan, ${selection.seats} seats.`
        : `Same features, billed ${selection.period}.`
      : `Moving to ${to.name}, ${workspace} gains ${gains.length === 0 ? "nothing" : gains.length === 1 ? "1 thing" : `${gains.length} things`} and loses ${
          losses.length === 0
            ? "nothing"
            : losses.length === 1
              ? "1"
              : `${losses.length}`
        }.`;

  const cta =
    result.kind === "now"
      ? `Pay ${money(result.total)} and switch`
      : result.kind === "later"
        ? `Switch on 1 ${renewMonth}`
        : result.kind === "contact"
          ? "Talk to us"
          : `Switch to ${to.name}`;

  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        TOKENS,
        "relative mx-auto w-full max-w-[72rem] px-4 pt-6 pb-10 text-[var(--hui-color-foreground-base-primary)] sm:px-6 lg:px-10 lg:pt-14",
        className,
      )}
    >
      <MotionConfig reducedMotion="user">
        <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
          <div className="flex min-w-0 flex-1 basis-64 flex-col gap-1">
            <h2
              id={titleId}
              data-slot="page-title"
              className="m-0 text-[26px] leading-8 font-medium tracking-[-0.022em]"
            >
              Change plan
            </h2>
            <p className="m-0 text-sm leading-[22px] text-[var(--hui-color-foreground-base-secondary)]">
              {workspace} is on {planLabel(from, current.period)}, with{" "}
              {current.seats} seats. Unused time comes back as credit.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ToggleGroup
              aria-label="Billing cycle"
              value={[selection.period]}
              onValueChange={(value) =>
                value[0] && pick({ period: value[0] as Period })
              }
            >
              <ToggleGroupItem value="monthly" size="sm" className="px-3">
                Monthly
              </ToggleGroupItem>
              <ToggleGroupItem
                value="yearly"
                size="sm"
                className="gap-1.5 px-3"
              >
                Yearly
                <span className="font-normal text-[var(--hui-color-foreground-accent-primary)]">
                  −{bestSaving}%
                </span>
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </header>

        <div className="mt-8 grid gap-12 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,21rem)] lg:gap-14">
          <div className="min-w-0">
            {/* The plans, side by side. The picked one gets the wash. */}
            <section aria-labelledby={plansId}>
              <h3 id={plansId} className="sr-only">
                Plans
              </h3>
              <div
                role="radiogroup"
                aria-labelledby={plansId}
                className="-mx-2 grid grid-cols-2 gap-1 sm:-mx-3 xl:grid-cols-4"
              >
                {plans.map((plan, index) => {
                  const selected = plan.id === selection.plan;
                  const isCurrent = plan.id === current.plan;
                  const price = plan.price
                    ? plan.price[selection.period]
                    : null;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => pick({ plan: plan.id })}
                      onKeyDown={(event) => {
                        const step =
                          event.key === "ArrowRight" ||
                          event.key === "ArrowDown"
                            ? 1
                            : event.key === "ArrowLeft" ||
                                event.key === "ArrowUp"
                              ? -1
                              : 0;
                        if (!step) return;
                        event.preventDefault();
                        const nextPlan =
                          plans[(index + step + plans.length) % plans.length];
                        pick({ plan: nextPlan.id });
                        const group = event.currentTarget.parentElement;
                        requestAnimationFrame(() =>
                          (
                            group?.querySelector(
                              '[aria-checked="true"]',
                            ) as HTMLElement | null
                          )?.focus(),
                        );
                      }}
                      className="group relative flex min-w-0 cursor-pointer flex-col rounded-[14px] px-3 py-3.5 text-left outline-none focus-visible:[outline:var(--hui-focus-ring)] sm:px-4 sm:py-4"
                    >
                      {selected ? (
                        <motion.span
                          aria-hidden="true"
                          layoutId={`${titleId}-plan`}
                          className="absolute inset-0 rounded-[inherit] bg-[var(--wash)]"
                          transition={{
                            type: "spring",
                            bounce: 0.12,
                            duration: 0.45,
                          }}
                        />
                      ) : null}
                      <span className="relative flex items-baseline justify-between gap-2">
                        <span className="text-[14px] leading-5 font-medium">
                          {plan.name}
                        </span>
                        {isCurrent ? (
                          <span className="text-[13px] leading-[18px] text-[var(--hui-color-foreground-base-secondary)]">
                            Current
                          </span>
                        ) : null}
                      </span>
                      <span className="relative mt-2 flex items-baseline gap-1.5">
                        <span
                          className={cn(
                            "text-[26px] leading-8 font-medium tracking-[-0.03em] tabular-nums motion-safe:transition-colors",
                            selected
                              ? ""
                              : "text-[var(--hui-color-foreground-base-secondary)] group-hover:text-[var(--hui-color-foreground-base-primary)]",
                          )}
                        >
                          {price === null ? "Custom" : wholeMoney.format(price)}
                        </span>
                        {price !== null && price > 0 ? (
                          <span className="text-[13px] leading-[18px] text-[var(--hui-color-foreground-base-secondary)]">
                            a seat a month
                          </span>
                        ) : null}
                      </span>
                      <span className="relative mt-1 text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
                        {plan.price &&
                        plan.price.monthly > 0 &&
                        selection.period === "yearly" ? (
                          <>
                            <span className="line-through decoration-[var(--hui-color-foreground-base-secondary)]">
                              {wholeMoney.format(plan.price.monthly)}
                            </span>{" "}
                            billed monthly
                          </>
                        ) : plan.seatLimit ? (
                          `Up to ${plan.seatLimit} people`
                        ) : plan.price ? (
                          `${wholeMoney.format(plan.price.yearly)} billed yearly`
                        ) : (
                          "Priced by contract"
                        )}
                      </span>
                      <span className="relative mt-3 text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)] max-sm:hidden">
                        {plan.summary}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Exactly what changes for this workspace. */}
            <section aria-labelledby={diffId} className="mt-12">
              <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
                <div className="flex min-w-0 flex-col gap-1">
                  <h3 id={diffId} data-slot="section-title" className="sr-only">
                    What changes for {workspace}
                  </h3>
                  <p
                    aria-live="polite"
                    className="m-0 text-[17px] leading-6 font-medium tracking-[-0.014em]"
                  >
                    {headline}
                  </p>
                </div>
              </div>

              {gains.length + losses.length > 0 ? (
                <ul className="m-0 mt-4 flex list-none flex-col p-0">
                  <AnimatePresence initial={false} mode="popLayout">
                    {[...losses, ...gains].map(({ feature, change }) => {
                      const before = featureValue(feature, current.plan);
                      const after = featureValue(feature, selection.plan);
                      const note =
                        change === "gain"
                          ? (feature.gainNote ?? feature.note)
                          : (feature.lossNote ?? feature.note);
                      return (
                        <motion.li
                          key={`${feature.id}-${selection.plan}`}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className={cn(
                            "grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 border-t-[0.5px] border-[var(--rule)] py-3 sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,15rem)]",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              "mt-0.5 flex size-4 items-center justify-center rounded-full",
                              change === "gain"
                                ? "bg-[var(--hui-color-background-accent-primary)] text-[var(--hui-color-foreground-accent-primary)]"
                                : "bg-[var(--loss)] text-[var(--caution)]",
                            )}
                          >
                            {change === "gain" ? (
                              <Plus className="size-2.5" strokeWidth={3} />
                            ) : (
                              <Minus className="size-2.5" strokeWidth={3} />
                            )}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-[14px] leading-5 font-medium">
                              <span className="sr-only">
                                {change === "gain" ? "Gained: " : "Lost: "}
                              </span>
                              {feature.label}
                            </span>
                            {note ? (
                              <span
                                className={cn(
                                  "block text-[13px] leading-5",
                                  change === "loss"
                                    ? "text-[var(--caution)]"
                                    : "text-[var(--hui-color-foreground-base-secondary)]",
                                )}
                              >
                                {note}
                              </span>
                            ) : null}
                          </span>
                          <span className="col-start-2 mt-1 flex flex-wrap items-baseline gap-x-2 text-[13px] leading-5 tabular-nums sm:col-start-3 sm:mt-0 sm:flex-nowrap sm:justify-end sm:text-right sm:whitespace-nowrap">
                            <span className="line-through decoration-[var(--hui-color-border-base-tertiary)]">
                              <span className="sr-only">from </span>
                              <ValueText value={before} muted />
                            </span>
                            <ArrowRight
                              aria-hidden="true"
                              className="size-3 shrink-0 self-center text-[var(--hui-color-foreground-base-secondary)]"
                            />
                            <span
                              className={cn(
                                "font-medium",
                                change === "loss" && "text-[var(--caution)]",
                              )}
                            >
                              <span className="sr-only">to </span>
                              <ValueText value={after} />
                            </span>
                          </span>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              ) : (
                <p
                  className={cn(
                    "mt-4 rounded-[var(--hui-radius-3)] bg-[var(--wash)] px-4 py-4",
                    SECONDARY,
                  )}
                >
                  {selection.plan !== current.plan
                    ? "These plans offer the same things."
                    : selection.period !== current.period
                      ? "Everything stays as it is. Only the bill changes."
                      : "Pick another plan, cycle or seat count to see what changes."}
                </p>
              )}

              {same.length ? (
                <Collapsible className="mt-3">
                  <CollapsibleTrigger className="group flex cursor-pointer items-center gap-1.5 rounded-[var(--hui-radius-2)] px-0 py-1 text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)] outline-none hover:text-[var(--hui-color-foreground-base-primary)] focus-visible:[outline:var(--hui-focus-ring)]">
                    <ChevronDown
                      aria-hidden="true"
                      className="size-3.5 motion-safe:transition-transform group-data-[panel-open]:rotate-180"
                    />
                    {same.length}{" "}
                    {same.length === 1 ? "thing stays" : "things stay"} the same
                  </CollapsibleTrigger>
                  <CollapsiblePanel>
                    <ul className="m-0 mt-2 flex list-none flex-col p-0">
                      {same.map(({ feature }) => (
                        <li
                          key={feature.id}
                          className="flex flex-wrap items-baseline justify-between gap-x-4 border-t-[0.5px] border-[var(--rule)] py-2.5 text-[13px] leading-5"
                        >
                          <span>
                            {feature.label}
                            {feature.note ? (
                              <span className="text-[var(--hui-color-foreground-base-secondary)]">
                                {" "}
                                · {feature.note}
                              </span>
                            ) : null}
                          </span>
                          <span className="text-[var(--hui-color-foreground-base-secondary)]">
                            <ValueText
                              value={featureValue(feature, selection.plan)}
                              muted
                            />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </CollapsiblePanel>
                </Collapsible>
              ) : null}
            </section>
          </div>

          {/* The receipt for today, worked out as you choose. */}
          <section
            aria-labelledby={receiptId}
            className="min-w-0 lg:sticky lg:top-6 lg:self-start"
          >
            <div className="rounded-[18px] bg-[var(--stage)] p-3 sm:p-4">
              <Sheet className="px-5 py-5">
                <div className="flex items-start justify-between gap-4 pe-4">
                  <RectoMark />
                  <h3
                    id={receiptId}
                    data-slot="receipt-title"
                    className="m-0 text-[13px] leading-[18px] font-normal text-[var(--hui-color-foreground-base-secondary)]"
                  >
                    {result.kind === "later"
                      ? `Due ${shortDate(addDays(cycle.end, 1))}`
                      : "Due today"}
                  </h3>
                </div>

                <p className="m-0 mt-5 text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)]">
                  {planLabel(to, selection.period)}
                </p>
                <p
                  aria-live="polite"
                  className="m-0 text-[32px] leading-10 font-medium tracking-[-0.03em]"
                >
                  {result.kind === "contact" ? (
                    "Custom"
                  ) : (
                    <Money value={result.total} />
                  )}
                </p>

                <Field className="mt-4 flex-row items-center justify-between gap-3">
                  <FieldLabel className="text-[13px] font-normal text-[var(--hui-color-foreground-base-secondary)]">
                    Seats
                  </FieldLabel>
                  <NumberField
                    value={selection.seats}
                    min={inUse}
                    max={500}
                    disabled={
                      result.kind === "blocked" || result.kind === "contact"
                    }
                    onValueChange={(value) =>
                      pick({ seats: value ?? selection.seats })
                    }
                    size="sm"
                    className="w-[7.5rem]"
                  >
                    <NumberFieldGroup className="w-full">
                      <NumberFieldDecrement aria-label="Fewer seats" />
                      <NumberFieldInput />
                      <NumberFieldIncrement aria-label="More seats" />
                    </NumberFieldGroup>
                  </NumberField>
                </Field>

                <div className="mt-4">
                  {result.lines.length ? (
                    <SheetLines
                      lines={result.lines}
                      taxLabel={taxLabel}
                      taxRate={taxRate}
                    />
                  ) : (
                    <p
                      className={cn(
                        "m-0 border-t-[0.5px] border-[var(--rule)] pt-3",
                        SECONDARY,
                      )}
                    >
                      {result.kind === "same"
                        ? "Nothing changes, so nothing is charged."
                        : result.kind === "contact"
                          ? "Enterprise is priced for you. We reply within a working day."
                          : result.kind === "blocked"
                            ? result.reason
                            : `Nothing today. ${from.name} runs until ${longDate(cycle.end)}, then ${to.name} starts.`}
                    </p>
                  )}
                </div>

                {result.next ? (
                  <p className={cn("m-0 mt-4", SECONDARY)}>
                    Then {money(result.next.amount)} + {taxLabel} on{" "}
                    {longDate(result.next.date, true)},{" "}
                    {result.next.period === "yearly"
                      ? "once a year"
                      : "each month"}
                    .
                  </p>
                ) : null}
                {selection.period === "yearly" &&
                yearlySaving > 0 &&
                result.kind !== "same" ? (
                  <p className="m-0 mt-1 text-[13px] leading-5 text-[var(--hui-color-foreground-accent-primary)]">
                    Yearly saves {wholeMoney.format(yearlySaving)} a year
                    against monthly.
                  </p>
                ) : null}
                {selection.period === "monthly" &&
                to.price &&
                to.price.monthly > to.price.yearly ? (
                  <button
                    type="button"
                    onClick={() => pick({ period: "yearly" })}
                    className="mt-1 cursor-pointer rounded-[6px] p-0 text-left text-[13px] leading-5 text-[var(--hui-color-foreground-accent-primary)] underline decoration-transparent underline-offset-[3px] outline-none hover:decoration-current focus-visible:[outline:var(--hui-focus-ring)]"
                  >
                    Yearly would save{" "}
                    {wholeMoney.format(
                      (to.price.monthly - to.price.yearly) *
                        12 *
                        selection.seats,
                    )}{" "}
                    a year
                  </button>
                ) : null}

                <div className="mt-5">
                  {result.kind === "contact" ? (
                    <Button
                      render={<a href={contactHref} />}
                      className="w-full"
                    >
                      Talk to us
                    </Button>
                  ) : (
                    <Button
                      className="w-full"
                      disabled={
                        result.kind === "same" ||
                        result.kind === "blocked" ||
                        status !== "idle"
                      }
                      onClick={confirm}
                    >
                      {status === "working" ? (
                        <LoaderCircle
                          aria-hidden="true"
                          className="motion-safe:animate-spin"
                        />
                      ) : null}
                      {status === "done" ? <Check aria-hidden="true" /> : null}
                      {status === "working"
                        ? "Switching"
                        : status === "done"
                          ? "Done"
                          : cta}
                    </Button>
                  )}
                  {confirmError && (
                    <p role="alert" className="mt-3 text-sm text-[var(--hui-color-foreground-danger-primary)]">
                      We couldn’t confirm this change. Check your plan before retrying.
                    </p>
                  )}
                  <p className="m-0 mt-2 text-center text-[13px] leading-[18px] text-balance text-[var(--hui-color-foreground-base-secondary)]">
                    {result.kind === "now"
                      ? `Charged to ${paymentMethod}. Invoice by email.`
                      : result.kind === "later"
                        ? "You can change your mind until then."
                        : result.kind === "blocked"
                          ? "Nothing is charged."
                          : "Nothing to pay."}
                  </p>
                </div>
              </Sheet>
            </div>
          </section>
        </div>

        <p role="status" className="sr-only">
          {notice}
        </p>

        <div className="pointer-events-none sticky bottom-4 z-20 mt-8 flex justify-center sm:bottom-6">
          {!notice && (result.kind === "now" || result.kind === "later") ? (
            // Phones get the total at hand, since the receipt sits below the comparison.
            <div className="pointer-events-auto flex max-w-full items-center gap-1 rounded-[14px] bg-[var(--bar)] p-1 ps-4 text-[var(--bar-ink)] shadow-[var(--float)] sm:hidden">
              <span className="min-w-0 [overflow-wrap:anywhere] py-1.5 pe-2 text-[13px] leading-5 tabular-nums">
                {result.kind === "later"
                  ? `Nothing due today`
                  : `Due today ${money(result.total)}`}
              </span>
              <Button
                variant="link"
                size="sm"
                className={BAR_BUTTON}
                onClick={() =>
                  document
                    .getElementById(receiptId)
                    ?.scrollIntoView({ behavior: "smooth", block: "center" })
                }
              >
                Review
                <ArrowRight aria-hidden="true" />
              </Button>
            </div>
          ) : null}
          {notice ? (
            <div className="pointer-events-auto flex max-w-full items-center gap-1 rounded-[14px] bg-[var(--bar)] p-1 ps-4 text-[var(--bar-ink)] shadow-[var(--float)] motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2">
              <Check aria-hidden="true" className="size-3.5 shrink-0" />
              <span className="min-w-0 [overflow-wrap:anywhere] py-1.5 ps-1 pe-2 text-[13px] leading-5">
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
  );
}

export { BillingChangePlan };
export type {
  BillingChangePlanProps,
  BillingCycle,
  Period,
  Plan,
  PlanFeature,
  PlanId,
  Subscription,
};
