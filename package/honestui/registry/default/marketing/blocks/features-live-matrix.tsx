"use client"

import * as React from "react"
import {
  Bell as BellIcon,
  Calendar as CalendarIcon,
  Check as CheckIcon,
  Download as DownloadIcon,
  Lock as LockIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { BlockPortrait } from "@/registry/default/blocks/components/block-portrait"
import { DocMark } from "@/registry/default/blocks/components/document-mark"
import {
  downloadApprovalRecord,
  type ApprovalRecord,
} from "@/registry/default/marketing/foundation/approval-record"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import { Button } from "@/registry/default/ui/button"
import { Slider } from "@/registry/default/ui/slider"
import { Switch } from "@/registry/default/ui/switch"
import { Toggle, ToggleGroup } from "@/registry/default/ui/toggle-group"

type CapabilityKey = "approvers" | "reminders" | "due" | "lock"

interface Capability {
  title: string
  description: string
}

interface FeaturesLiveMatrixProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** The title and sentence beside each rule. Missing keys keep the example copy. */
  capabilities?: Partial<Record<CapabilityKey, Capability>>
  /** Three reviewers, by full name. The first one gets the reminders. */
  reviewers?: string[]
  /** The document the rules act on. */
  documentTitle?: string
  /** The file the export button produces. */
  fileName?: string
  /** Override the simulated approval record with your application’s export. */
  onExport?: (record: ApprovalRecord) => void | Promise<void>
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_CAPABILITIES: Record<CapabilityKey, Capability> = {
  approvers: {
    title: "Two approvers",
    description: "Require a second person to sign off.",
  },
  reminders: {
    title: "Reminders",
    description: "Follow up with the next reviewer.",
  },
  due: {
    title: "Due date",
    description: "One deadline for everyone.",
  },
  lock: {
    title: "Lock on approval",
    description: "An approved version can’t be edited.",
  },
}

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]

const DUE_OPTIONS = [
  { value: "3", label: "3 days" },
  { value: "7", label: "1 week" },
  { value: "14", label: "2 weeks" },
]

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)

/**
 * Four rules beside the document they govern. Change a rule and the document
 * answers: who must sign, when, who gets reminded, and whether it locks.
 */
export function FeaturesLiveMatrix({
  title = "Approvals on your terms.",
  description = "Set a deadline, choose a reviewer and try signing off on the sample agreement.",
  capabilities,
  reviewers = ["Priya Nair", "Tomás Aller", "Ines Duarte"],
  documentTitle = "Harrow master services agreement",
  fileName = "Harrow MSA v4.pdf",
  onExport = downloadApprovalRecord,
  id,
  className,
}: FeaturesLiveMatrixProps) {
  const titleId = React.useId()
  const copy = { ...DEFAULT_CAPABILITIES, ...capabilities }
  const people = reviewers.filter((person) => person.trim()).slice(0, 3)

  const [two, setTwo] = React.useState(true)
  const [remindOn, setRemindOn] = React.useState(true)
  const [remindDays, setRemindDays] = React.useState(2)
  const [span, setSpan] = React.useState("7")
  const [lock, setLock] = React.useState(true)
  const [reviewer, setReviewer] = React.useState(0)
  const [approved, setApproved] = React.useState<number[]>([])
  const [exported, setExported] = React.useState<"idle" | "working" | "done" | "error">("idle")

  const required = two && people.length > 1 ? 2 : 1
  const done = approved.length >= required
  const locked = done && lock
  const next =
    people[reviewer] && !approved.includes(reviewer)
      ? reviewer
      : people.findIndex((_, index) => !approved.includes(index))
  // Counted from Monday 7 December.
  const due = new Date(2026, 11, 7 + Number(span)).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  })
  const nudged = people[next]

  const exportRecord = async () => {
    if (!done || exported === "working") return
    setExported("working")
    try {
      await onExport({
        title: documentTitle,
        fileName,
        locked,
        due,
        approvers: approved.map((index) => people[index]),
      })
      setExported("done")
    } catch {
      setExported("error")
    }
  }

  const approve = () => {
    if (done || next < 0) return
    setApproved((current) => [...current, next])
    setExported("idle")
  }
  const reset = () => {
    setApproved([])
    setReviewer(0)
    setExported("idle")
  }

  const status = locked ? "Approved · locked" : done ? "Approved" : `${approved.length} of ${required} approved`

  const rules: { key: CapabilityKey; control: React.ReactNode; detail?: React.ReactNode }[] = [
    {
      key: "approvers",
      control: (
        <Switch
          disabled={people.length < 2 || exported === "working"}
          checked={two && people.length > 1}
          onCheckedChange={(value) => {
            setTwo(value)
            setExported("idle")
          }}
          aria-label={copy.approvers.title}
        />
      ),
    },
    {
      key: "reminders",
      control: <Switch checked={remindOn} onCheckedChange={setRemindOn} aria-label={copy.reminders.title} />,
      detail: remindOn && (
        <div className="mt-4 flex items-center gap-4">
          <Slider
            className="flex-1 pointer-coarse:[&_[data-slot=slider-control]]:h-11!"
            min={1}
            max={Math.min(Number(span) - 1, 6)}
            step={1}
            value={remindDays}
            onValueChange={(value) => setRemindDays(Array.isArray(value) ? value[0] : value)}
            getAriaLabel={() => "Days before a reminder"}
            getAriaValueText={() => `${remindDays} ${remindDays === 1 ? "day" : "days"}`}
          />
          <span className="mkt-meta w-14 text-end tabular-nums">
            {remindDays} {remindDays === 1 ? "day" : "days"}
          </span>
        </div>
      ),
    },
    {
      key: "due",
      control: (
        <ToggleGroup
          aria-label={copy.due.title}
          size="sm"
          value={[span]}
          disabled={exported === "working"}
          onValueChange={(value: string[]) => {
            if (value[0]) {
              setSpan(value[0])
              setRemindDays(Math.min(remindDays, Number(value[0]) - 1))
              setExported("idle")
            }
          }}
        >
          {DUE_OPTIONS.map((option) => (
            <Toggle key={option.value} value={option.value}>
              {option.label}
            </Toggle>
          ))}
        </ToggleGroup>
      ),
    },
    {
      key: "lock",
      control: (
        <Switch
          checked={lock}
          disabled={exported === "working"}
          onCheckedChange={(value) => {
            setLock(value)
            setExported("idle")
          }}
          aria-label={copy.lock.title}
        />
      ),
    },
  ]

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading titleId={titleId} title={title} description={description} align="split" />

        <div className="mt-(--mkt-head-gap) grid grid-cols-1 items-center gap-x-(--mkt-column-gap) gap-y-8 lg:grid-cols-12">
          {/* The rules. */}
          <div className="min-w-0 lg:col-span-5">
            <ul className="m-0 flex list-none flex-col divide-y divide-(--mkt-line) p-0">
              {rules.map((rule) => (
                <li key={rule.key} className="py-5 first:pt-0 last:pb-0 sm:py-6">
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
                    <div className="min-w-0">
                      <h3
                        data-slot="rule-title"
                        className="m-0 text-[18px] leading-6 tracking-[-0.018em] text-(--mkt-ink) font-medium"
                      >
                        {copy[rule.key].title}
                      </h3>
                      <p className="mkt-meta mt-1">{copy[rule.key].description}</p>
                    </div>
                    {/* A three-way choice is too wide to share a phone row
                        with its sentence, so it takes a row of its own. */}
                    <div
                      className={cn(
                        "shrink-0",
                        rule.key === "due" &&
                          "max-sm:basis-full max-sm:[&_[data-slot=toggle-group]]:w-full max-sm:[&_[data-slot=toggle]]:flex-1"
                      )}
                    >
                      {rule.control}
                    </div>
                  </div>
                  {rule.detail}
                </li>
              ))}
            </ul>
          </div>

          {/* The document the rules act on. */}
          <div className="min-w-0 lg:col-span-7">
            <div className="relative isolate flex h-full flex-col overflow-hidden rounded-[22px] bg-[#e0edff] p-3 sm:p-9 lg:px-8 lg:py-10 dark:bg-[#192844]">
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-1 bg-[linear-gradient(to_right,#608ae52b_1px,transparent_1px),linear-gradient(to_bottom,#608ae52b_1px,transparent_1px)] bg-size-[32px_32px] [mask-image:linear-gradient(to_top,black,transparent)]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-x-10 top-6 bottom-12 -z-1 -rotate-3 rounded-xl border border-(--mkt-line) bg-(--mkt-frame) max-sm:hidden"
              />
              <article
                aria-label={`${documentTitle}, as reviewers see it`}
                className="mkt-frame flex flex-1 flex-col rounded-2xl"
              >
                <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-(--mkt-line) px-5 py-3.5">
                  <DocMark kind="MSA" signed={done} className="h-7 w-6" />
                  <span className="min-w-0 truncate text-[14px] leading-6 font-medium">
                    {fileName.replace(/\.pdf$/i, "")}
                  </span>
                  <span
                    aria-live="polite"
                    className={cn(
                      "ms-auto inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.8125rem] leading-5 [font-weight:500] motion-safe:transition-colors motion-safe:duration-200",
                      done
                        ? "bg-[#e2f6ed] text-[#0a684d] dark:bg-[#123a30] dark:text-[#81e9be]"
                        : "bg-(--mkt-wash) text-(--mkt-ink-soft)"
                    )}
                  >
                    {locked && <LockIcon className="size-3.5" aria-hidden="true" />}
                    {done && !locked && <CheckIcon className="size-3.5" aria-hidden="true" />}
                    {status}
                  </span>
                </header>

                <div className="px-5 pt-7 pb-2 sm:px-8">
                  <p className="mkt-serif text-[clamp(1.55rem,2vw,1.9rem)] leading-tight tracking-[-0.035em] [overflow-wrap:anywhere]">
                    {documentTitle}
                  </p>
                  <div
                    className={cn(
                      "mt-4 flex flex-col gap-3 text-[1rem] leading-[1.6] text-(--mkt-ink-soft) motion-safe:transition-opacity motion-safe:duration-500 motion-safe:ease-(--mkt-ease)",
                      locked && "text-(--mkt-ink)"
                    )}
                  >
                    <p className="m-0">
                      <span className="text-(--mkt-ink)">12.1</span> Either party may end this agreement with{" "}
                      <span className="rounded-(--hui-radius-1) bg-(--mkt-accent-wash) px-1 whitespace-nowrap text-(--mkt-accent-ink)">
                        60 days
                      </span>{" "}
                      written notice.
                    </p>
                    <p className="m-0">
                      <span className="text-(--mkt-ink)">12.2</span> Invoices are due within{" "}
                      {!done && <del className="text-(--mkt-ink-soft)">45</del>}{" "}
                      <span className="rounded-(--hui-radius-1) bg-(--mkt-accent-wash) px-1 whitespace-nowrap text-(--mkt-accent-ink)">
                        30 days
                      </span>{" "}
                      of receipt.
                    </p>
                  </div>
                </div>

                {/* Sign-off: who, by when, and who hears about it. */}
                <div className="mt-auto grid gap-5 px-5 py-6 sm:grid-cols-2 sm:px-8">
                  <div>
                    <p className="mkt-meta">
                      Sign-off ·{" "}
                      {required === people.length
                        ? `all ${people.length}`
                        : `any ${required} of ${people.length}`}
                    </p>
                    <ul className="m-0 mt-2.5 flex list-none gap-2.5 p-0">
                      {people.map((name, index) => {
                        const signed = approved.includes(index)
                        return (
                          <li key={name} className="relative">
                            <button
                              type="button"
                              title={signed ? `${name} approved` : `Choose ${name}`}
                              aria-label={signed ? `${name} approved` : `Choose ${name}`}
                              aria-pressed={!done && next === index}
                              disabled={done || signed}
                              onClick={() => setReviewer(index)}
                              className={cn(
                                !done && next === index && "outline-2 outline-offset-2 outline-(--mkt-accent)",
                                "enabled:cursor-pointer enabled:hover:ring-2 enabled:hover:ring-(--mkt-accent) focus-visible:[outline:var(--hui-focus-ring)]",
                                "relative grid size-10 place-items-center rounded-full text-[0.8125rem] [font-weight:500] motion-safe:transition-colors motion-safe:duration-200",
                                signed
                                  ? "bg-(--mkt-accent) text-(--hui-color-foreground-accent-emphasis)"
                                  : "bg-(--mkt-wash) text-(--mkt-ink-soft) shadow-[inset_0_0_0_1px_var(--mkt-line-strong)]"
                              )}
                            >
                              {initials(name)}
                              <BlockPortrait name={name} />
                              {signed && (
                                <span className="absolute -end-0.5 bottom-0 z-1 grid size-4 place-items-center rounded-full bg-[#13815e] text-white outline-2 outline-(--mkt-frame)">
                                  <CheckIcon aria-hidden="true" className="size-3" strokeWidth={3} />
                                </span>
                              )}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                  <div className="flex flex-col gap-2.5 text-[0.9375rem] leading-5 sm:pt-7">
                    <p className="m-0 flex items-center gap-2">
                      <CalendarIcon
                        className="size-4 text-(--mkt-ink-soft)"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      Due <span className="[font-weight:500]">{due}</span>
                    </p>
                    <p aria-live="polite" className="m-0 flex items-center gap-2 text-(--mkt-ink-soft)">
                      <BellIcon className="size-4" strokeWidth={1.5} aria-hidden="true" />
                      {!remindOn
                        ? "No reminders"
                        : done || !nudged
                          ? "Nobody to remind"
                          : `Reminds ${nudged.split(" ")[0]} on ${DAYS[remindDays]}`}
                    </p>
                  </div>
                </div>

                <footer className="flex flex-wrap items-center gap-2 border-t border-(--mkt-line) px-5 py-3.5 sm:px-8">
                  {done ? (
                    <>
                      <Button disabled={exported === "working"} onClick={exportRecord} variant="accent">
                        {exported === "done" ? (
                          <CheckIcon aria-hidden="true" />
                        ) : (
                          <DownloadIcon aria-hidden="true" />
                        )}
                        {exported === "done"
                          ? "Export again"
                          : exported === "working"
                            ? "Preparing…"
                            : "Export PDF"}
                      </Button>
                      <Button variant="ghost" onClick={reset} disabled={exported === "working"}>
                        Start again
                      </Button>
                    </>
                  ) : (
                    <Button variant="accent" onClick={approve} disabled={next < 0}>
                      <CheckIcon aria-hidden="true" />
                      {next < 0 ? "No reviewers" : `Approve as ${people[next].split(" ")[0]}`}
                    </Button>
                  )}
                  <span aria-live="polite" className="mkt-meta ms-auto">
                    {exported === "error"
                      ? "Export failed. Try again."
                      : exported === "done"
                        ? "Record exported"
                        : locked
                          ? "Edits start version 5"
                          : done
                            ? "Still editable"
                            : ""}
                  </span>
                </footer>
              </article>
            </div>
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { Capability, CapabilityKey, FeaturesLiveMatrixProps }
