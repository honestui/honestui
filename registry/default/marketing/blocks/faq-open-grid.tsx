"use client"

import * as React from "react"
import { Check, Mail, PencilLine, RotateCcw, Server, CloudCheck } from "honestui/icons"
import { DocMark } from "@/registry/default/blocks/components/document-mark"
import { Slider } from "@/registry/default/ui/slider"

import { cn } from "@/lib/utils"
import { EXAMPLE_QUESTIONS } from "@/registry/default/marketing/foundation/example-questions"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingQuestion } from "@/registry/default/marketing/foundation/types"
import { SceneAvatar, SceneStatus } from "@/registry/default/marketing/scenes/parts"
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

const grounds = {
  mail: "bg-[#e2eaff] dark:bg-[#182745]",
  contract: "bg-[#f3ebdd] dark:bg-[#362f26]",
  storage: "bg-[#dcf1eb] dark:bg-[#183831]",
  billing: "bg-[#eee7fc] dark:bg-[#2c2344]",
}

function Proof({
  children,
  hint,
  ground,
}: {
  children: React.ReactNode
  hint: React.ReactNode
  ground: keyof typeof grounds
}) {
  return (
    <div
      className={cn(
        "relative isolate flex h-full flex-col items-center justify-center rounded-[23px] px-3 pt-8 pb-4 sm:px-8 sm:pt-10 sm:pb-5",
        grounds[ground]
      )}
    >
      <div className="relative my-auto w-full max-w-[24rem] rounded-[18px] border border-(--mkt-line) bg-(--mkt-frame) p-4 text-[0.9375rem] leading-5 shadow-[0_2px_4px_-1px_#1626400a,0_12px_22px_-8px_#17274013] sm:p-5">
        {ground === "mail" && (
          <>
            <span
              aria-hidden="true"
              className="absolute inset-0 -z-2 -translate-y-1 -rotate-[4deg] rounded-[18px] border border-(--mkt-line) bg-(--mkt-frame)"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 -z-1 -translate-y-1 rotate-[2.5deg] rounded-[18px] border border-(--mkt-line) bg-(--mkt-frame)"
            />
          </>
        )}
        {children}
      </div>
      <p
        aria-live="polite"
        className="m-0 mt-5 max-w-full text-center text-[0.875rem] leading-5 text-balance text-[#36414f] dark:text-[#e1e6ee]"
      >
        {hint}
      </p>
    </div>
  )
}

const meta = "text-[0.8125rem] leading-5 text-(--mkt-ink-soft)"
const control = "min-h-10 rounded-xl px-3.5 text-sm! pointer-coarse:min-h-11"

function EmailProof() {
  const [approved, setApproved] = React.useState(false)
  return (
    <Proof ground="mail" hint={approved ? "Ines approved without an account." : "Approve from Ines’s inbox."}>
      <div className="flex flex-wrap items-center gap-2.5">
        <SceneAvatar who="tomas" className="size-9" />
        <span className="min-w-0 flex-1">
          <span className="block font-medium">Tomás Aller</span>
          <span className={cn(meta, "block [overflow-wrap:anywhere]")}>To Ines · via Recto</span>
        </span>
        <Mail className="size-5 text-(--mkt-ink-soft)" aria-hidden="true" strokeWidth={1.65} />
      </div>
      <p className="m-0 my-4 text-pretty leading-snug">
        Ines, can you sign off on the new supplier terms by Friday?
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--mkt-line) pt-4">
        <span className="flex items-center gap-2.5">
          <DocMark kind="PDF" signed={approved} />
          <span>
            <span className="block text-sm font-medium">Supplier terms</span>
            {approved ? (
              <SceneStatus status="approved" label="Approved" />
            ) : (
              <span className={meta}>v3 · 2 pages</span>
            )}
          </span>
        </span>
        <Button
          variant={approved ? "outline" : "accent"}
          onClick={() => setApproved(!approved)}
          className={control}
        >
          {approved ? (
            <RotateCcw aria-hidden="true" strokeWidth={1.75} />
          ) : (
            <Check aria-hidden="true" strokeWidth={2} />
          )}
          {approved ? "Undo" : "Approve"}
        </Button>
      </div>
    </Proof>
  )
}

function VersionProof() {
  const [edited, setEdited] = React.useState(false)
  return (
    <Proof ground="contract" hint={edited ? "Both reviewers received the edit." : "Change the payment terms."}>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="inline-flex items-center gap-2 font-medium">
          <DocMark kind="MSA" className="h-7 w-6" />
          Supplier terms
        </span>
        <span className="rounded-md bg-(--mkt-wash) px-2 py-1 text-[0.8125rem] tabular-nums">
          Version {edited ? 4 : 3}
        </span>
      </div>
      <p
        className="m-0 my-4 min-h-[3.25rem] text-[1.1875rem] leading-snug tracking-[-0.018em] text-pretty"
      >
        <span className="me-2 text-base text-(--mkt-ink-soft)">4.2</span>Invoices are payable within{" "}
        {edited ? <del className="text-[#ac3327] decoration-1 dark:text-[#ffa69b]">30 days</del> : "30 days"}
        {edited && (
          <>
            {" "}
            <ins className="rounded-md bg-[#dbf6e9] px-1 text-[#136446] no-underline dark:bg-[#144033] dark:text-[#a4f3cd]">
              45 days
            </ins>
          </>
        )}
        .
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--mkt-line) pt-4">
        <span className="flex flex-wrap items-center gap-2.5">
          <span className="flex -space-x-2">
            <SceneAvatar who="ines" className="size-7 ring-2 ring-(--mkt-frame)" />
            <SceneAvatar who="tomas" className="size-7 ring-2 ring-(--mkt-frame)" />
          </span>
          <SceneStatus
            status={edited ? "waiting" : "approved"}
            label={edited ? "2 to review" : "2 approved"}
            className="text-sm"
          />
        </span>
        <Button variant="outline" className={control} onClick={() => setEdited(!edited)}>
          {edited ? (
            <RotateCcw aria-hidden="true" strokeWidth={1.75} />
          ) : (
            <PencilLine aria-hidden="true" strokeWidth={1.75} />
          )}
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

/** Schematic of the North Atlantic with a marker for the active region. */
function Atlantic({ europe }: { europe: boolean }) {
  const dots = React.useId().replace(/[^a-z0-9]/gi, "")
  return (
    <svg aria-hidden="true" viewBox="0 0 390 116" className="my-2 w-full text-[#008964] dark:text-[#82e9c6]">
      <defs>
        <pattern id={dots} patternUnits="userSpaceOnUse" width="5" height="5">
          <circle cx="2" cy="2" r="1.6" fill="currentColor" />
        </pattern>
      </defs>
      <path
        fill={`url(#${dots})`}
        opacity=".52"
        d="M0 0h64l-7 17 16 8 4-16 13 1 1 11 8 7 19 6-14 8-18-1-10 9 17-3-6 10-12-2-15 11-10 14-7 4 7 7-20 14 3 11H0Z M115 0h67l-3 11-20 7-13 11-16-7-8-20Z M201 3l24 1-4 10-10 2-7-7ZM279 14l12 1 8 14-4 5 7 9-16 1 1-10-8-10-3 11-13 2 1-11 9-5ZM319 0h71v64l-20-2-7 6 27 8v40H244l13-23 20-7 7-13 32-3 21 13 27 6-6-10-12-5-8-14-12-6-4 13-17-16-8 21-27 3 3-17 14-1-3-9 20-5 14-16 13-8-5 15 11-18 12-3-9-8-8 12-12 3-1 14-17-4 4-13Z"
      />
      <g transform={europe ? "translate(312 41)" : "translate(51 77)"}>
        <circle r="19" fill="currentColor" opacity=".17" />
        <circle r="11" fill="currentColor" opacity=".3" />
        <circle r="6" fill="currentColor" stroke="var(--mkt-frame)" strokeWidth="2.5" />
      </g>
    </svg>
  )
}

function RegionProof() {
  const name = React.useId()
  const [region, setRegion] = React.useState<(typeof REGIONS)[number]["id"]>("eu")
  const chosen = REGIONS.find((item) => item.id === region) ?? REGIONS[0]
  return (
    <Proof
      ground="storage"
      hint={`Backups stay in ${chosen.zone === "Europe" ? "Europe" : "the United States"}.`}
    >
      <fieldset className="m-0 grid min-w-0 grid-cols-2 gap-1 rounded-[14px] border-0 bg-(--mkt-wash) p-1">
        <legend className="sr-only">Data region</legend>
        {REGIONS.map((item) => (
          <label
            key={item.id}
            className="relative flex min-h-10 cursor-pointer items-center justify-center rounded-[11px] text-sm font-medium text-(--mkt-ink-soft) has-checked:bg-(--mkt-frame) has-checked:text-(--mkt-ink) has-checked:shadow-sm has-focus-visible:[outline:var(--hui-focus-ring)]"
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
      <Atlantic europe={chosen.id === "eu"} />
      <dl key={region} className="mkt-swap m-0 flex flex-wrap justify-between gap-3 text-sm">
        {["Documents", "Backups"].map((name, index) => (
          <div key={name}>
            <dt className="mb-0.5 flex items-center gap-1.5 text-(--mkt-ink-soft)">
              {index === 0 ? (
                <Server aria-hidden="true" className="size-4" strokeWidth={1.7} />
              ) : (
                <CloudCheck aria-hidden="true" className="size-4" strokeWidth={1.7} />
              )}
              {name}
            </dt>
            <dd className="m-0 font-medium tabular-nums">
              {chosen.code}-{index + 1}
            </dd>
          </div>
        ))}
      </dl>
    </Proof>
  )
}

const SEAT = 15
const MONTH_DAYS = 30

function ProrateProof() {
  const [day, setDay] = React.useState(20)
  const days = MONTH_DAYS - day + 1
  const charge = (SEAT * days) / MONTH_DAYS
  return (
    <Proof ground="billing" hint="Move the slider to change Priya’s start date.">
      <div className="flex flex-wrap items-center gap-3">
        <SceneAvatar who="priya" className="size-10" />
        <div>
          <p className="m-0 font-medium tabular-nums">Priya joins Nov {day}</p>
          <p className={cn("m-0", meta)}>${SEAT} per seat each month</p>
        </div>
      </div>
      <div aria-hidden="true" className="mt-5 flex h-10 gap-0.5 sm:gap-1">
        {Array.from({ length: MONTH_DAYS }, (_, index) => (
          <span
            key={index}
            className={cn(
              "flex-1 rounded-xs motion-safe:transition-colors",
              index < day - 1 ? "bg-(--mkt-line)" : "bg-[#8254f7] dark:bg-[#af92ff]"
            )}
          />
        ))}
      </div>
      <Slider
        className="mx-auto mt-0.5 w-[calc(100%-1rem)] [--fee:#8254f7] dark:[--fee:#af92ff] [&_[data-slot=slider-control]]:h-10! [&_[data-slot=slider-track]]:bg-(--fee) [&_[data-slot=slider-indicator]]:bg-(--mkt-wash) [&_[data-slot=slider-thumb-visual]]:border-2 [&_[data-slot=slider-thumb-visual]]:border-(--fee)"
        min={1}
        max={MONTH_DAYS}
        value={day}
        step={1}
        onValueChange={(next) => setDay(Array.isArray(next) ? next[0] : next)}
        getAriaLabel={() => "Day Priya joins"}
        getAriaValueText={() =>
          `November ${day}, ${days} ${days === 1 ? "day" : "days"} at $${charge.toFixed(2)} total`
        }
      />
      <p className="m-0 flex flex-wrap items-center justify-between gap-2 tabular-nums">
        <span className="text-sm text-(--mkt-ink-soft)">
          {days} of {MONTH_DAYS} days
        </span>
        <span className="text-2xl font-medium tracking-[-0.03em]">${charge.toFixed(2)}</span>
      </p>
    </Proof>
  )
}

const PROOFS = [
  <EmailProof key="email" />,
  <VersionProof key="version" />,
  <RegionProof key="region" />,
  <ProrateProof key="prorate" />,
]

const DEFAULT_QUESTIONS: FaqOpenGridQuestion[] = EXAMPLE_QUESTIONS.filter((_, index) => index !== 2)
  .slice(0, 4)
  .map((item, index) => ({ ...item, proof: PROOFS[index] }))

/**
 * Every answer in view, each with a small piece of the product under it to
 * try what the answer says. For a few questions that all deserve reading.
 */
export function FaqOpenGrid({
  title = "How it works in practice.",
  description = "Sign off from an inbox, edit a clause, pick a region or price a new seat.",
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
        <dl className="m-0 mt-(--mkt-head-gap) grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 md:gap-y-14 lg:gap-x-12">
          {questions.map((item) => (
            <div
              key={item.question}
              className={cn(
                "grid min-w-0 grid-cols-1 content-start",
                withProofs
                  ? "md:row-span-3 md:grid-rows-subgrid md:gap-y-0"
                  : "border-t border-(--mkt-line) pt-6"
              )}
            >
              <dt className="mkt-title text-balance text-(--mkt-ink)">{item.question}</dt>
              <dd className="mkt-body m-0 mt-2.5 max-w-[34rem] text-pretty [&_a]:underline [&_a]:underline-offset-4 [&_p+p]:mt-3 [&_p]:m-0">
                {item.answer}
              </dd>
              {item.proof && <dd className="m-0 mt-6">{item.proof}</dd>}
            </div>
          ))}
        </dl>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { FaqOpenGridProps, FaqOpenGridQuestion }
