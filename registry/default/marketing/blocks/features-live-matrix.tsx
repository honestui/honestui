"use client"

import * as React from "react"
import {
  Bell as BellIcon,
  Calendar as CalendarIcon,
  Check as CheckIcon,
  Download as DownloadIcon,
  FileText as FileTextIcon,
  Lock as LockIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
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
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_CAPABILITIES: Record<CapabilityKey, Capability> = {
  approvers: {
    title: "Two approvers",
    description: "Publish after two people agree, not one.",
  },
  reminders: {
    title: "Reminders",
    description: "Nudge whoever is holding things up.",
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

const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`

/**
 * Four rules beside the document they govern. Change a rule and the document
 * answers: who must sign, when, who gets reminded, and whether it locks.
 */
export function FeaturesLiveMatrix({
  title = "Set the rules. Watch the document follow.",
  description = "Each switch is the real control. The document is what your reviewers see, and it answers as you change them.",
  capabilities,
  reviewers = ["Priya Nair", "Tomás Aller", "Ines Duarte"],
  documentTitle = "Harrow master services agreement",
  fileName = "Harrow MSA v4.pdf",
  id,
  className,
}: FeaturesLiveMatrixProps) {
  const titleId = React.useId()
  const copy = { ...DEFAULT_CAPABILITIES, ...capabilities }
  const people = reviewers.slice(0, 3)

  const [two, setTwo] = React.useState(true)
  const [remindOn, setRemindOn] = React.useState(true)
  const [remindDays, setRemindDays] = React.useState(2)
  const [span, setSpan] = React.useState("7")
  const [lock, setLock] = React.useState(true)
  const [approved, setApproved] = React.useState<number[]>([])
  const [exported, setExported] = React.useState<"idle" | "working" | "done">("idle")

  const required = two ? 2 : 1
  const done = approved.length >= required
  const locked = done && lock
  const next = people.findIndex((_, index) => !approved.includes(index))
  // Counted from Monday 7 December.
  const due = new Date(2026, 11, 7 + Number(span)).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  })
  const nudged = people.find((_, index) => !approved.includes(index))

  React.useEffect(() => {
    if (exported !== "working") return
    const timer = window.setTimeout(() => setExported("done"), 900)
    return () => window.clearTimeout(timer)
  }, [exported])

  const approve = () => {
    if (done || next < 0) return
    setApproved((current) => [...current, next])
  }
  const reset = () => {
    setApproved([])
    setExported("idle")
  }

  const status = locked ? "Approved · locked" : done ? "Approved" : `Needs ${required - approved.length} more`

  const log = [
    { id: "open", who: people[1] ?? "Reviewer", what: "opened v4", at: "09:12" },
    ...approved.map((index, order) => ({
      id: `a${index}`,
      who: people[index],
      what: "approved v4",
      at: clock(10 * 60 + 4 + order * 11),
    })),
  ].slice(-3)

  const rules: { key: CapabilityKey; control: React.ReactNode; detail?: React.ReactNode }[] = [
    {
      key: "approvers",
      control: <Switch checked={two} onCheckedChange={setTwo} aria-label={copy.approvers.title} />,
    },
    {
      key: "reminders",
      control: (
        <Switch checked={remindOn} onCheckedChange={setRemindOn} aria-label={copy.reminders.title} />
      ),
      detail: remindOn && (
        <div className="mt-4 flex items-center gap-4">
          <Slider
            className="flex-1 pointer-coarse:[&_[data-slot=slider-control]]:h-11!"
            min={1}
            max={6}
            step={1}
            value={remindDays}
            onValueChange={(value) => setRemindDays(Array.isArray(value) ? value[0] : value)}
            getAriaLabel={() => "Days before a reminder"}
            getAriaValueText={() => `${remindDays} days`}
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
          onValueChange={(value: string[]) => {
            if (value[0]) setSpan(value[0])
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
      control: <Switch checked={lock} onCheckedChange={setLock} aria-label={copy.lock.title} />,
    },
  ]

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="grid gap-x-(--mkt-column-gap) gap-y-12 lg:grid-cols-12 lg:items-center">
          {/* The rules. */}
          <div className="lg:col-span-5">
            <MarketingHeading id={titleId} className="max-w-[14em]">
              {title}
            </MarketingHeading>
            {description && <p className="mkt-lead mt-5 max-w-[30rem]">{description}</p>}

            <ul className="m-0 mt-10 flex list-none flex-col gap-2 p-0">
              {rules.map((rule) => (
                <li
                  key={rule.key}
                  className="rounded-(--mkt-radius-panel) bg-(--mkt-wash) px-5 py-4"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <h3
                        data-slot="rule-title"
                        className="m-0 text-[1rem] leading-6 tracking-[-0.012em] text-(--mkt-ink) [font-weight:500]"
                      >
                        {copy[rule.key].title}
                      </h3>
                      <p className="mkt-meta">{copy[rule.key].description}</p>
                    </div>
                    <div className="shrink-0">{rule.control}</div>
                  </div>
                  {rule.detail}
                </li>
              ))}
            </ul>
          </div>

          {/* The document the rules act on. */}
          <div className="lg:col-span-7">
            <div className="rounded-(--mkt-radius-panel) bg-(--mkt-accent-wash) p-3 sm:p-6 lg:p-8">
              <article
                aria-label={`${documentTitle}, as reviewers see it`}
                className="mkt-frame flex flex-col"
              >
                <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b-[0.5px] border-(--mkt-line) px-5 py-3.5">
                  <FileTextIcon className="size-4 shrink-0 text-(--mkt-ink-soft)" strokeWidth={1.5} aria-hidden="true" />
                  <span className="text-[0.9375rem] leading-6 [font-weight:500]">{fileName.replace(/\.pdf$/, "")}</span>
                  <span
                    aria-live="polite"
                    className={cn(
                      "ms-auto inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.8125rem] leading-5 [font-weight:500] motion-safe:transition-colors motion-safe:duration-300",
                      done
                        ? "bg-(--mkt-accent) text-(--hui-color-foreground-accent-emphasis)"
                        : "bg-(--mkt-wash) text-(--mkt-ink-soft)"
                    )}
                  >
                    {locked && <LockIcon className="size-3.5" aria-hidden="true" />}
                    {done && !locked && <CheckIcon className="size-3.5" aria-hidden="true" />}
                    {status}
                  </span>
                </header>

                <div className="px-5 pt-6 pb-2 sm:px-8">
                  <p className="mkt-meta">Version 4 · 2 changes since version 3</p>
                  <p className="mt-1 text-[1.25rem] leading-7 tracking-[-0.02em] [font-weight:500]">
                    {documentTitle}
                  </p>
                  <p
                    className={cn(
                      "mt-3 text-[0.9375rem] leading-6 text-(--mkt-ink-soft) motion-safe:transition-opacity",
                      locked && "opacity-60"
                    )}
                  >
                    Either party may end this agreement with{" "}
                    <span className="rounded-[3px] bg-(--mkt-accent-wash) px-0.5 text-(--mkt-accent-ink)">60 days</span>{" "}
                    written notice. Invoices are due within 30 days of receipt.
                  </p>
                </div>

                {/* Sign-off: who, by when, and who hears about it. */}
                <div className="grid gap-5 px-5 py-6 sm:grid-cols-2 sm:px-8">
                  <div>
                    <p className="mkt-meta">
                      Sign-off · {required} of {people.length}
                    </p>
                    <ul className="m-0 mt-2.5 flex list-none gap-1.5 p-0">
                      {people.map((name, index) => {
                        const signed = approved.includes(index)
                        return (
                          <li key={name} className="relative">
                            <span
                              title={name}
                              className={cn(
                                "grid size-9 place-items-center rounded-full text-[0.75rem] [font-weight:500] motion-safe:transition-colors motion-safe:duration-300",
                                signed
                                  ? "bg-(--mkt-accent) text-(--hui-color-foreground-accent-emphasis)"
                                  : "bg-(--mkt-wash) text-(--mkt-ink-soft)"
                              )}
                            >
                              {initials(name)}
                            </span>
                            <span className="sr-only">
                              {name}, {signed ? "approved" : "waiting"}
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                  <div className="flex flex-col gap-2 text-[0.875rem] leading-5">
                    <p className="m-0 flex items-center gap-2">
                      <CalendarIcon className="size-4 text-(--mkt-ink-soft)" strokeWidth={1.5} aria-hidden="true" />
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

                <ol aria-label="Activity" className="m-0 list-none bg-(--mkt-frame-inset) px-5 py-3 sm:px-8">
                  {log.map((row) => (
                    <li
                      key={row.id}
                      className="mkt-swap flex items-baseline justify-between gap-3 py-1 text-[0.875rem] leading-5 text-(--mkt-ink-soft)"
                    >
                      <span className="truncate">
                        <span className="text-(--mkt-ink)">{row.who}</span> {row.what}
                      </span>
                      <span className="shrink-0 tabular-nums">{row.at}</span>
                    </li>
                  ))}
                </ol>

                <footer className="flex flex-wrap items-center gap-2 border-t-[0.5px] border-(--mkt-line) px-5 py-3.5 sm:px-8">
                  {done ? (
                    <>
                      <Button
                        size="sm"
                        disabled={exported === "working"}
                        onClick={() => setExported(exported === "done" ? "idle" : "working")}
                      >
                        {exported === "done" ? (
                          <CheckIcon aria-hidden="true" />
                        ) : (
                          <DownloadIcon aria-hidden="true" />
                        )}
                        {exported === "done" ? "Downloaded" : exported === "working" ? "Preparing…" : "Export signed PDF"}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={reset}>
                        Start again
                      </Button>
                    </>
                  ) : (
                    <Button size="sm" onClick={approve}>
                      Approve as {people[next]?.split(" ")[0]}
                    </Button>
                  )}
                  <span aria-live="polite" className="mkt-meta ms-auto">
                    {locked ? "Edits start version 5" : done ? "Still editable" : "Editable"}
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
