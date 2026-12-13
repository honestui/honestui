"use client"

import * as React from "react"
import { FileText as FileTextIcon, Mail as MailIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { EXAMPLE_QUESTIONS } from "@/registry/default/marketing/foundation/example-questions"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingQuestion } from "@/registry/default/marketing/foundation/types"
import {
  CAST,
  SceneAvatar,
  SceneChange,
  SceneStatus,
} from "@/registry/default/marketing/scenes/parts"
import { Button } from "@/registry/default/ui/button"

interface FaqOpenGridQuestion extends MarketingQuestion {
  /** A small piece of the product under the answer, to try what it says. */
  proof?: React.ReactNode
}

interface FaqOpenGridProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Four to six short ones. */
  questions?: FaqOpenGridQuestion[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

/**
 * A piece of the product at the size it really is, with a caption under it
 * that says what to try, then what just happened.
 */
function Proof({ children, hint }: { children: React.ReactNode; hint: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 flex-col justify-between rounded-(--mkt-radius-frame) border border-(--mkt-line) bg-(--mkt-frame) p-5 text-[0.9375rem] leading-6 tracking-[-0.008em] text-(--mkt-ink) sm:p-6">
        {children}
      </div>
      <p aria-live="polite" className="m-0 mt-3 min-h-10 text-[0.875rem] leading-5 text-(--mkt-ink-soft) [text-wrap:pretty] lg:min-h-5">
        {hint}
      </p>
    </div>
  )
}

/** Proof text one step down, for addresses and counts. */
const meta = "text-[0.8125rem] leading-5 text-(--mkt-ink-soft)"
const avatar = "size-8 text-[0.6875rem]"
const status = "text-[0.875rem] [&_svg]:size-4"
const control = "h-9 px-3.5 [font-size:0.875rem] pointer-coarse:h-11"

/** A reviewer approves from the email itself. */
function EmailProof() {
  const [approved, setApproved] = React.useState(false)
  return (
    <Proof hint={approved ? "Approved from the email. No account was made." : "Approve as Ines, from her inbox."}>
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-(--mkt-line)">
          <MailIcon aria-hidden="true" className="size-4 text-(--mkt-ink-soft)" strokeWidth={1.5} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-pretty [font-weight:500]">Supplier contract needs your approval</span>
          <span className={cn(meta, "block [overflow-wrap:anywhere]")}>To ines@northwind.co, from Recto</span>
        </span>
      </div>
      <p className="m-0 mt-3 text-(--mkt-ink-soft)">
        Tomás sent you version 3. Read the two pages, then approve here.
      </p>
      <div className="mt-4 flex min-h-11 items-center justify-between gap-3 border-t border-(--mkt-line) pt-4">
        {approved ? (
          <span key="done" className="mkt-swap flex items-center gap-2.5">
            <SceneAvatar who="ines" className={avatar} />
            <SceneStatus status="approved" label="Approved by Ines" className={status} />
          </span>
        ) : (
          <span />
        )}
        <Button
          variant={approved ? "outline" : "default"}
          aria-pressed={approved}
          onClick={() => setApproved((value) => !value)}
          className={control}
        >
          {approved ? "Undo" : "Approve"}
        </Button>
      </div>
    </Proof>
  )
}

/** An edit after approval starts a new version and asks again. */
function VersionProof() {
  const [edited, setEdited] = React.useState(false)
  const people = ["ines", "tomas"] as const
  return (
    <Proof hint={edited ? "Version 4 went back to both, showing only the change." : "Change the payment terms."}>
      <div className="flex items-center gap-3">
        <FileTextIcon aria-hidden="true" className="size-4.5 shrink-0 text-(--mkt-ink-soft)" strokeWidth={1.5} />
        <span className="min-w-0 flex-1 truncate [font-weight:500]">Supplier contract</span>
        <span
          key={edited ? "v4" : "v3"}
          className="mkt-swap rounded-(--hui-radius-1) bg-(--mkt-line) px-2 text-[0.8125rem] leading-6 tabular-nums text-(--mkt-ink-soft)"
        >
          Version {edited ? 4 : 3}
        </span>
      </div>
      {/* Room for the change to wrap on narrow cards, so editing never moves the page. */}
      <p className="m-0 mt-3 min-h-12 text-(--mkt-ink-soft) lg:min-h-0">
        4.2 Invoices are paid within{" "}
        {edited ? <SceneChange from="30 days" to="45 days" /> : <span className="text-(--mkt-ink)">30 days</span>}.
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-(--mkt-line) pt-4">
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {people.map((who) => (
            <li key={who} className="flex items-center gap-2.5">
              <SceneAvatar who={who} className="size-7 text-[0.625rem]" />
              <SceneStatus
                status={edited ? "waiting" : "approved"}
                label={edited ? `${CAST[who].name.split(" ")[0]}, asked again` : `${CAST[who].name.split(" ")[0]} approved`}
                className={status}
              />
            </li>
          ))}
        </ul>
        <Button
          variant="outline"
          aria-pressed={edited}
          onClick={() => setEdited((value) => !value)}
          className={control}
        >
          {edited ? "Undo edit" : "Edit 4.2"}
        </Button>
      </div>
    </Proof>
  )
}

const REGIONS = [
  { id: "eu", label: "Frankfurt", code: "eu-central", zone: "Europe" },
  { id: "us", label: "Virginia", code: "us-east", zone: "United States" },
] as const

/** The region is a choice, and backups follow it. */
function RegionProof() {
  const name = React.useId()
  const [region, setRegion] = React.useState<(typeof REGIONS)[number]["id"]>("eu")
  const chosen = REGIONS.find((item) => item.id === region) ?? REGIONS[0]
  return (
    <Proof hint={`Pick where the workspace lives. Backups stay in ${chosen.zone}.`}>
      <fieldset className="m-0 grid min-w-0 grid-cols-2 gap-1 rounded-(--mkt-radius-control) border-0 bg-(--mkt-line) p-1">
        <legend className="sr-only">Data region</legend>
        {REGIONS.map((item) => (
          <label
            key={item.id}
            className="relative flex h-9 cursor-pointer items-center justify-center rounded-(--hui-radius-1) text-(--mkt-ink-soft) [font-weight:500] has-checked:bg-(--mkt-frame) has-checked:text-(--mkt-ink) has-focus-visible:[outline:var(--hui-focus-ring)] hover:text-(--mkt-ink) motion-safe:transition-[color,background-color] motion-safe:duration-200 motion-safe:ease-(--mkt-ease) pointer-coarse:h-11"
          >
            <input
              type="radio"
              name={name}
              value={item.id}
              checked={region === item.id}
              onChange={() => setRegion(item.id)}
              className="absolute inset-0 m-0 cursor-pointer appearance-none opacity-0"
            />
            {item.label}
          </label>
        ))}
      </fieldset>
      <dl key={region} className="mkt-swap m-0 mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        {[
          ["Documents", `${chosen.code}-1`],
          ["Backups", `${chosen.code}-2`],
        ].map(([label, value]) => (
          <React.Fragment key={label}>
            <dt className="text-(--mkt-ink-soft)">{label}</dt>
            <dd className="m-0 text-end tabular-nums">{value}</dd>
          </React.Fragment>
        ))}
      </dl>
    </Proof>
  )
}

const JOIN_DAYS = [1, 10, 20, 28]
const SEAT = 15
const MONTH_DAYS = 30

/** A person who joins on the 20th pays for the days left. */
function ProrateProof() {
  const name = React.useId()
  const [day, setDay] = React.useState(20)
  const days = MONTH_DAYS - day + 1
  const charge = (SEAT * days) / MONTH_DAYS
  return (
    <Proof hint="Change the day Priya joins.">
      <div className="flex items-center gap-3">
        <SceneAvatar who="priya" className={avatar} />
        <span className="min-w-0 flex-1 truncate">
          <span className="[font-weight:500]">Priya joins</span>
          <span className={meta}>, $15 a seat each month</span>
        </span>
      </div>
      <fieldset className="m-0 mt-4 grid min-w-0 grid-cols-4 gap-1.5 border-0 p-0">
        <legend className="sr-only">Day Priya joins</legend>
        {JOIN_DAYS.map((value) => (
          <label
            key={value}
            className="relative flex h-9 cursor-pointer items-center justify-center rounded-(--mkt-radius-control) text-(--mkt-ink-soft) tabular-nums [font-weight:500] shadow-[inset_0_0_0_1px_var(--mkt-line-strong)] has-checked:bg-(--mkt-ink) has-checked:text-(--mkt-paper) has-checked:shadow-none has-focus-visible:[outline:var(--hui-focus-ring)] hover:text-(--mkt-ink) hover:bg-(--mkt-line) has-checked:hover:bg-(--mkt-ink) has-checked:hover:text-(--mkt-paper) motion-safe:transition-colors motion-safe:duration-150 motion-safe:ease-(--mkt-ease) pointer-coarse:h-11"
          >
            <input
              type="radio"
              name={name}
              value={value}
              checked={day === value}
              onChange={() => setDay(value)}
              className="absolute inset-0 m-0 cursor-pointer appearance-none opacity-0"
            />
            {`Nov ${value}`}
          </label>
        ))}
      </fieldset>
      <div aria-hidden="true" className="mt-4 flex h-1.5 overflow-hidden rounded-full bg-(--mkt-line)">
        <span
          className="ms-auto block h-full rounded-full bg-(--mkt-accent) motion-safe:transition-[width] motion-safe:duration-500 motion-safe:ease-(--mkt-ease)"
          style={{ width: `${(days / MONTH_DAYS) * 100}%` }}
        />
      </div>
      <p aria-live="polite" className="m-0 mt-3 flex items-baseline justify-between gap-3">
        <span className={cn(meta, "tabular-nums")}>
          {days} of {MONTH_DAYS} days
        </span>
        <span className="tabular-nums">
          <span className="text-[1.25rem] tracking-[-0.02em] [font-weight:500]">${charge.toFixed(2)}</span>
          <span className={meta}> this month</span>
        </span>
      </p>
    </Proof>
  )
}

const PROOFS = [<EmailProof key="email" />, <VersionProof key="version" />, <RegionProof key="region" />, <ProrateProof key="prorate" />]

const DEFAULT_QUESTIONS: FaqOpenGridQuestion[] = EXAMPLE_QUESTIONS.filter((_, index) => index !== 2)
  .slice(0, 4)
  .map((item, index) => ({ ...item, proof: PROOFS[index] }))

/**
 * Every answer in view, each with a small piece of the product under it to
 * try what the answer says. For a few questions that all deserve reading.
 */
export function FaqOpenGrid({
  title = "What people check first.",
  description = "Each answer comes with the part of Recto it describes. Try them.",
  questions = DEFAULT_QUESTIONS,
  id,
  className,
}: FaqOpenGridProps) {
  const titleId = React.useId()
  const withProofs = questions.some((item) => item.proof)

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading align="split" titleId={titleId} title={title} description={description} />
        <dl className="m-0 mt-(--mkt-head-gap) grid grid-cols-1 gap-x-[clamp(2rem,1rem+5vw,6rem)] gap-y-14 md:grid-cols-2 md:gap-y-16">
          {questions.map((item) => (
            <div
              key={item.question}
              className={cn(
                "grid grid-cols-1 content-start border-t border-(--mkt-line-strong) pt-6",
                withProofs && "md:row-span-3 md:grid-rows-subgrid md:gap-y-0"
              )}
            >
              <dt className="mkt-title text-(--mkt-ink)">{item.question}</dt>
              <dd className="mkt-body m-0 mt-2.5 max-w-[34rem] [&_a]:underline [&_a]:underline-offset-4 [&_p+p]:mt-3 [&_p]:m-0">
                {item.answer}
              </dd>
              {withProofs && <dd className="m-0 mt-7">{item.proof}</dd>}
            </div>
          ))}
        </dl>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { FaqOpenGridProps, FaqOpenGridQuestion }
