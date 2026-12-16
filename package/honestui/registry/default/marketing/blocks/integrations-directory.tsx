"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Link2,
  MessageSquare,
  Orbit,
  PauseFilled,
  PenLine,
  PlayFilled,
  Search,
  Share2,
  Target,
  Users,
  Webhook,
  X,
} from "honestui/icons"
import { Adobe, Github } from "honestui/logos"

import { cn } from "@/lib/utils"
import { INTEGRATION_MARKS as marks } from "@/registry/default/marketing/foundation/integration-marks"
import { useIntegrationMotion } from "@/registry/default/marketing/foundation/integration-motion"
import { Checkbox } from "@/registry/default/ui/checkbox"
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "@/registry/default/ui/dialog"
import { RectoMark } from "@/registry/default/marketing/foundation/example-brands"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingLink } from "@/registry/default/marketing/foundation/types"
import { Button } from "@/registry/default/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/registry/default/ui/input-group"
import { Toggle, ToggleGroup } from "@/registry/default/ui/toggle-group"

interface DirectoryIntegration {
  name: string
  /** A square mark. Use the tool's own logo when you have the right to. */
  mark: React.ReactNode
  /** One line on what it does with your documents. */
  description: string
  /** Must match one of `categories`. */
  category: string
  /** Use your setup or documentation link. Omit it to try a local connection preview. */
  action?: MarketingLink
  /** An inline setup guide in place of the interactive preview. */
  guide?: { steps: string[]; sample: string }
  /** What moves between the tool and the product. Falls back to its category's `events`. */
  events?: IntegrationEvent[]
}

interface IntegrationEvent {
  /** `in` travels from the tool to the product, `out` from the product to the tool. */
  direction: "in" | "out"
  /** The thing that moves: a file, a message, an event name. */
  item: string
  /** What it does on arrival. */
  result: string
}

interface IntegrationsDirectoryProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** The filter labels, in order. "All" is added in front. */
  categories?: string[]
  integrations?: DirectoryIntegration[]
  /** One line per category on what moves between the tool and the product. */
  flows?: Record<string, string>
  /** Per category, the events the panel plays between the tool and the product. */
  events?: Record<string, IntegrationEvent[]>
  /** Where the empty state sends people to ask for a missing integration. */
  request?: MarketingLink
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const symbol = "size-full rounded-[23%] p-[13%] text-white"
const SIGN_OFF = {
  steps: [
    "Select the policy folder in your repository.",
    "Choose who reviews changes to those files.",
    "Add the Recto approval check to the merge requirements. Each new revision asks for a fresh decision.",
  ],
  sample: "Policy change #482\nLegal · Ines Duarte\nApproved · revision 3",
}
const DELIVERY = {
  steps: [
    "Choose an event such as approval.completed.",
    "Add the destination in your workspace and send a test event.",
    "Confirm that the document, decision and version match the record in Recto.",
  ],
  sample: JSON.stringify({ event: "approval.completed", document: "Northwind MSA", version: 3 }, null, 2),
}

const DEFAULT_CATEGORIES = ["Storage", "Chat", "Signing", "CRM", "Developer"]

const DEFAULT_INTEGRATIONS: DirectoryIntegration[] = [
  {
    name: "Google Drive",
    category: "Storage",
    mark: marks.drive,
    description: "Start a review from any file or folder.",
  },
  {
    name: "Dropbox",
    category: "Storage",
    mark: marks.dropbox,
    description: "Save signed copies beside the original.",
  },
  {
    name: "Box",
    category: "Storage",
    mark: <Box className={cn(symbol, "bg-[#036bdf]")} strokeWidth={2} />,
    description: "Keep Box retention rules on approved files.",
  },
  {
    name: "SharePoint",
    category: "Storage",
    mark: <Share2 className={cn(symbol, "bg-[#007c88]")} strokeWidth={2} />,
    description: "Approve documents without leaving the library.",
  },
  {
    name: "Slack",
    category: "Chat",
    mark: marks.slack,
    description: "Approve or comment from a channel thread.",
  },
  {
    name: "Microsoft Teams",
    category: "Chat",
    mark: <Users className={cn(symbol, "bg-[#535abd]")} strokeWidth={2} />,
    description: "Requests arrive as cards in your team’s chat.",
  },
  {
    name: "Google Chat",
    category: "Chat",
    mark: <MessageSquare className={cn(symbol, "bg-[#139761]")} strokeWidth={2} />,
    description: "A daily note of what is waiting on you.",
  },
  {
    name: "DocuSign",
    category: "Signing",
    mark: marks.docusign,
    description: "Send the locked version for signature.",
  },
  {
    name: "Dropbox Sign",
    category: "Signing",
    mark: <PenLine className={cn(symbol, "bg-[#0969ff]")} strokeWidth={2} />,
    description: "Signatures land back on the approval record.",
  },
  {
    name: "Adobe Acrobat Sign",
    category: "Signing",
    mark: <Adobe className="size-full" />,
    description: "Use your existing Acrobat templates.",
  },
  {
    name: "Salesforce",
    category: "CRM",
    mark: marks.salesforce,
    description: "Open a contract review from a deal stage.",
  },
  {
    name: "HubSpot",
    category: "CRM",
    mark: <Orbit className={cn(symbol, "bg-[#fc663c]")} strokeWidth={2} />,
    description: "Show approval status on every deal.",
  },
  {
    name: "Pipedrive",
    category: "CRM",
    mark: <Target className={cn(symbol, "bg-[#123e34]")} strokeWidth={2} />,
    description: "Attach approved quotes to the deal.",
  },
  {
    name: "Jira",
    category: "Developer",
    mark: marks.jira,
    description: "Open a ticket when an approval stalls.",
  },
  {
    name: "GitHub",
    category: "Developer",
    mark: <Github className="size-full" />,
    description: "Require sign-off before policy files merge.",
    guide: SIGN_OFF,
  },
  {
    name: "Webhooks",
    category: "Developer",
    mark: <Webhook className={cn(symbol, "bg-[#17171a]")} strokeWidth={2} />,
    description: "Get an event for every view and approval.",
    guide: DELIVERY,
  },
]

const ALL = "All"

const DEFAULT_FLOWS: Record<string, string> = {
  Storage: "Files come in for review. Signed copies go back beside the original.",
  Chat: "Requests arrive where people talk, and their answers come back to Recto.",
  Signing: "The locked version goes out for signature. Signatures land on the record.",
  CRM: "A deal stage starts a review, and the deal shows where it stands.",
  Developer: "Events and checks through the API, for anything you build yourself.",
}

const DEFAULT_EVENTS: Record<string, IntegrationEvent[]> = {
  Storage: [
    { direction: "in", item: "Northwind MSA v3.docx", result: "Review opened, Ines asked first" },
    { direction: "out", item: "Northwind MSA v3, signed.pdf", result: "Saved beside the original" },
    { direction: "in", item: "Q3 price list.xlsx", result: "Review opened, three reviewers" },
  ],
  Chat: [
    { direction: "out", item: "Review: Northwind MSA", result: "Posted to #legal-review" },
    { direction: "in", item: "Tomás approved in the thread", result: "Step 2 of 3 done" },
    { direction: "in", item: "Priya commented on 4.2", result: "Added to version 3" },
  ],
  Signing: [
    { direction: "out", item: "Northwind MSA, locked v3", result: "Envelope sent to two signers" },
    { direction: "in", item: "Signed by Dana Park", result: "Signature on the record" },
    { direction: "in", item: "Signed by Ines Duarte", result: "Approval closed" },
  ],
  CRM: [
    { direction: "in", item: "Northwind moved to Contract", result: "MSA review opened" },
    { direction: "out", item: "MSA approved", result: "Deal shows Approved" },
    { direction: "out", item: "Quote v2 signed", result: "Attached to the deal" },
  ],
  Developer: [
    { direction: "out", item: "approval.completed", result: "Delivered, 200 in 84 ms" },
    { direction: "in", item: "Policy change in PR 482", result: "Sign-off required to merge" },
    { direction: "out", item: "review.stalled, 3 days", result: "Ticket opened for the owner" },
  ],
}

export function IntegrationsDirectory({
  title = "Connect your tools.",
  description = "Choose an app to see which files, messages, and decisions it can share with Recto.",
  categories = DEFAULT_CATEGORIES,
  integrations = DEFAULT_INTEGRATIONS,
  flows = DEFAULT_FLOWS,
  events = DEFAULT_EVENTS,
  request,
  id,
  className,
}: IntegrationsDirectoryProps) {
  const titleId = React.useId()
  const panelId = React.useId()
  const morph = `hui-int-${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`
  const search = React.useRef<HTMLInputElement>(null)
  const [query, setQuery] = React.useState("")
  const [category, setCategory] = React.useState(ALL)
  const [selected, setSelected] = React.useState(integrations[0]?.name)
  const panelMarkRef = React.useRef<HTMLSpanElement | null>(null)
  const setPanelMark = React.useCallback((node: HTMLSpanElement | null) => {
    panelMarkRef.current = node
  }, [])

  const [saved, setSaved] = React.useState<Record<string, Direction[]>>({})
  const list = React.useRef<HTMLUListElement>(null)
  const needle = query.trim().toLowerCase()
  const shown = integrations.filter(
    (item) =>
      (category === ALL || item.category === category) &&
      (!needle ||
        item.name.toLowerCase().includes(needle) ||
        item.description.toLowerCase().includes(needle) ||
        item.category.toLowerCase().includes(needle))
  )

  // The panel follows the selection, or the first match when a filter hides it.
  const active = shown.find((item) => item.name === selected) ?? shown[0]

  const stream = active ? (active.events ?? events[active.category] ?? []) : []
  const directions = active && Object.hasOwn(saved, active.name) ? saved[active.name] : undefined
  const allowed = directions ? stream.filter((event) => directions.includes(event.direction)) : stream
  const reset = () => {
    setQuery("")
    setCategory(ALL)
    setSelected(integrations[0]?.name)
    search.current?.focus()
  }
  const scope = category === ALL ? "" : `${category} `
  const count = `${shown.length} ${scope}${shown.length === 1 ? "integration" : "integrations"}`

  const choose = (name: string, tileMark: HTMLElement | null) => {
    const panelMark = panelMarkRef.current
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const wide = window.matchMedia("(min-width: 64rem)").matches
    // The tile's mark travels into the panel, so the two read as one thing.
    if (
      wide &&
      !reduce &&
      tileMark &&
      panelMark &&
      "startViewTransition" in document &&
      name !== active?.name
    ) {
      panelMark.style.viewTransitionName = "none"
      tileMark.style.viewTransitionName = morph
      document
        .startViewTransition(() => {
          tileMark.style.viewTransitionName = ""
          flushSync(() => setSelected(name))
          if (panelMarkRef.current) panelMarkRef.current.style.viewTransitionName = morph
        })
        .finished.finally(() => {
          if (panelMarkRef.current) panelMarkRef.current.style.viewTransitionName = ""
        })
    } else {
      setSelected(name)
    }
    if (!wide)
      tileMark
        ?.closest("li")
        ?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: reduce ? "instant" : "smooth" })
  }

  const step = (change: number) => {
    const index = (shown.indexOf(active) + change + shown.length) % shown.length
    choose(shown[index].name, list.current?.children[index]?.querySelector<HTMLElement>("[data-mark]") ?? null)
  }

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading
          align="split"
          titleId={titleId}
          title={title}
          description={description}
          className="[&_.mkt-lead]:[text-wrap:balance]"
        />

        <div className="mkt-form mt-(--mkt-head-gap) flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <InputGroup className="h-12 rounded-2xl lg:max-w-[23rem]">
            <InputGroupAddon>
              <Search className="size-4" aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              ref={search}
              type="search"
              className="[&::-webkit-search-cancel-button]:hidden"
              aria-label="Search integrations"
              placeholder="Search integrations"
              autoComplete="off"
              value={query}
              onChange={(event) => setQuery(event.currentTarget.value)}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing) return
                if (event.key === "Escape" && query) {
                  event.preventDefault()
                  setQuery("")
                }
                if (event.key === "Enter" && active) {
                  event.preventDefault()
                  choose(active.name, null)
                  document.getElementById(panelId)?.focus()
                }
              }}
            />
            {query && (
              <Button
                variant="ghost"
                size="icon"
                className="me-1.5 rounded-full"
                aria-label="Clear query"
                onClick={() => {
                  setQuery("")
                  search.current?.focus()
                }}
              >
                <X aria-hidden="true" />
              </Button>
            )}
          </InputGroup>

          <div className="min-w-0">
            <ToggleGroup
              aria-label="Category"
              className="grid h-auto w-full max-w-full grid-cols-3 gap-1 rounded-[18px] sm:flex sm:w-fit sm:flex-wrap sm:rounded-full"
              value={[category]}
              onValueChange={(next: string[]) => {
                if (next[0]) setCategory(next[0])
              }}
            >
              {[ALL, ...categories].map((name) => (
                <Toggle
                  key={name}
                  value={name}
                  className="h-auto min-h-10 min-w-0 rounded-xl px-1 [font-size:0.875rem] leading-tight! whitespace-normal sm:rounded-full sm:px-3.5"
                >
                  {name}
                </Toggle>
              ))}
            </ToggleGroup>
          </div>
        </div>

        <div className="my-3 flex min-h-10 flex-wrap items-center justify-between gap-x-3">
          <p aria-live="polite" className="mkt-meta tabular-nums">
            {count}
          </p>
          {(category !== ALL || query) && shown.length > 0 && (
            <Button variant="ghost" size="sm" className="ms-auto" onClick={reset}>
              Clear filters
            </Button>
          )}
          {shown.length > 1 && (
            <div className="flex gap-2 lg:hidden">
              <Button
                variant="outline"
                size="icon"
                className="rounded-full"
                onClick={() => step(-1)}
                aria-label="Previous app"
              >
                <ChevronLeft aria-hidden="true" strokeWidth={2} />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="rounded-full"
                onClick={() => step(1)}
                aria-label="Next app"
              >
                <ChevronRight aria-hidden="true" strokeWidth={2} />
              </Button>
            </div>
          )}
        </div>
        {active ? (
          <div className="grid min-w-0 gap-5 lg:grid-cols-[1.34fr_1fr] lg:gap-7">
            <ul
              ref={list}
              key={category + ":" + needle}
              className={cn(
                "-m-1.5 grid min-w-0 snap-x snap-mandatory scroll-px-2 list-none auto-cols-[min(39%,9rem)] grid-flow-col gap-2 overflow-x-auto p-1.5 [scrollbar-width:thin] sm:gap-3 lg:m-0 lg:auto-cols-auto lg:grid-flow-row lg:grid-cols-4 lg:overflow-visible lg:p-0",
                shown.length > 4 && "grid-rows-2 lg:grid-rows-none",
                shown.length > 12 ? "lg:auto-rows-fr" : "self-start"
              )}
            >
              {shown.map((item) => {
                const on = item.name === active.name
                return (
                  <li key={item.name} className="min-w-0 snap-start">
                    <button
                      type="button"
                      aria-label={item.name}
                      aria-pressed={on}
                      aria-controls={panelId}
                      onClick={(event) =>
                        choose(item.name, event.currentTarget.querySelector<HTMLElement>("[data-mark]"))
                      }
                      className={cn(
                        "group/app relative flex h-full min-h-24 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-[16px] border p-2.5 text-center outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2 motion-safe:transition-colors sm:min-h-30 sm:gap-3 sm:rounded-[19px] lg:min-h-[8.25rem]",
                        on
                          ? "border-(--mkt-accent) bg-(--mkt-accent-wash) text-(--mkt-accent-ink)"
                          : "border-(--mkt-line) bg-(--mkt-frame) hover:border-(--mkt-line-strong) hover:bg-(--mkt-wash)"
                      )}
                    >
                      <span
                        data-mark
                        aria-hidden="true"
                        className="grid size-10 place-items-center rounded-[28%] bg-white text-black shadow-[0_0_0_1px_#1216280c,0_4px_11px_-3px_#1216281a] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover/app:-translate-y-1 sm:size-12"
                      >
                        <span className="grid size-[66%] place-items-center [&>svg]:size-full">
                          {item.mark}
                        </span>
                      </span>
                      <span className="text-[0.875rem] leading-tight font-medium tracking-[-0.01em] text-balance [overflow-wrap:anywhere] sm:text-[0.9375rem]">
                        {item.name}
                      </span>
                      {Object.hasOwn(saved, item.name) ? (
                        <CircleCheck
                          aria-hidden="true"
                          strokeWidth={2}
                          className="absolute top-2 end-2 size-4 text-[#137c50] dark:text-[#75e6b9]"
                        />
                      ) : (
                        on && (
                          <Check
                            aria-hidden="true"
                            strokeWidth={2.4}
                            className="absolute top-2 end-2 size-3.5"
                          />
                        )
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
            <section
              id={panelId}
              aria-label={active.name}
              tabIndex={-1}
              className="flex min-w-0 scroll-mt-6 flex-col rounded-[22px] border border-(--mkt-line) bg-(--mkt-frame) p-4 shadow-[0_4px_12px_#17244605] focus-visible:[outline:var(--hui-focus-ring)] sm:p-6"
            >
              <span aria-live="polite" className="sr-only">
                {active.name} selected.
              </span>
              <IntegrationFlow
                key={active.name}
                integration={active}
                events={allowed}
                flow={flows[active.category]}
                onMark={setPanelMark}
              />
              <div className="mt-5">
                <Setup
                  key={active.name}
                  tool={active}
                  events={stream}
                  saved={directions}
                  onSave={(value) => {
                    setSaved((previous) => {
                      const next = { ...previous }
                      if (value) next[active.name] = value
                      else delete next[active.name]
                      return next
                    })
                  }}
                />
              </div>
            </section>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 rounded-[22px] border border-dashed border-(--mkt-line-strong) px-4 py-14 text-center sm:py-20 lg:min-h-96 lg:justify-center">
            <Search aria-hidden="true" className="mb-2 size-8 text-(--mkt-ink-soft)" />
            <p className="mkt-title m-0 max-w-[30ch] text-(--mkt-ink) [overflow-wrap:anywhere]">
              {needle ? `No ${scope}integration matches “${query.trim()}”.` : `No ${scope}integrations yet.`}
            </p>
            <p className="mkt-body m-0 max-w-[40ch]">Try a different name or choose another category.</p>
            <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
              <Button variant="outline" onClick={reset}>
                Clear search
              </Button>
              {request && (
                <Button
                  render={
                    <a
                      href={request.href}
                      target={request.external ? "_blank" : undefined}
                      rel={request.external ? "noopener noreferrer" : undefined}
                    />
                  }
                >
                  {request.label}
                  <ArrowRight aria-hidden="true" />
                </Button>
              )}
            </div>
          </div>
        )}
      </MarketingContainer>
    </MarketingSection>
  )
}

type Direction = IntegrationEvent["direction"]

/** Events remain readable when paused, including when only one direction is selected. */
function IntegrationFlow({
  integration,
  events,
  flow,
  onMark,
}: {
  integration: DirectoryIntegration
  events: IntegrationEvent[]
  flow?: string
  onMark: (node: HTMLSpanElement | null) => void
}) {
  const { root, running, setPlaying, tick, setTick, reduced } = useIntegrationMotion(events.length > 1, 4200)
  const first = tick % (events.length || 1)
  const current = events[first]
  const inbound = current?.direction === "in"
  const DirectionIcon = inbound ? ArrowRight : ArrowLeft
  return (
    <div ref={root} className="flex flex-1 flex-col">
      <div
        aria-hidden="true"
        className="flex min-h-28 items-center justify-center gap-3 rounded-[14px] bg-(--mkt-wash) bg-[radial-gradient(circle,var(--mkt-line)_0.8px,transparent_1px)] bg-size-[12px_12px] px-4 sm:min-h-32"
      >
        <span
          ref={onMark}
          className="grid size-14 shrink-0 place-items-center rounded-[26%] bg-white text-black shadow-(--mkt-frame-shadow) sm:size-16"
        >
          <span className="grid size-[59%] place-items-center [&>svg]:size-full">{integration.mark}</span>
        </span>
        <span className="relative grid max-w-[9rem] flex-1 place-items-center">
          <svg
            className="absolute h-4 w-full overflow-visible"
            viewBox="0 0 100 16"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M0 8H100"
              stroke="var(--mkt-accent)"
              strokeWidth="1.5"
              strokeDasharray="3 4"
              opacity=".5"
              vectorEffect="non-scaling-stroke"
            />
            {running && !reduced && (
              <circle key={tick} r="3" fill="var(--mkt-accent)">
                <animateMotion dur="2.3s" fill="freeze" path={inbound ? "M0 8H100" : "M100 8H0"} />
                <animate
                  attributeName="opacity"
                  values="0;1;1;0"
                  dur="2.3s"
                  keyTimes="0;0.08;0.9;1"
                  fill="freeze"
                />
              </circle>
            )}
          </svg>
          {current && (
            <span className="relative grid size-7 place-items-center rounded-full bg-(--mkt-accent) text-white">
              <DirectionIcon aria-hidden="true" className="size-4" strokeWidth={2} />
            </span>
          )}
        </span>
        <span className="grid size-14 shrink-0 place-items-center rounded-[26%] bg-linear-to-b from-[#497eff] via-[#244bff] to-[#1233dc] text-white shadow-(--mkt-frame-shadow) sm:size-16">
          <RectoMark className="size-[54%]" />
        </span>
      </div>
      <div className="mkt-swap my-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3
            data-slot="integration-name"
            className="m-0 text-[1.5rem] leading-tight font-medium tracking-[-0.03em] [overflow-wrap:anywhere]"
          >
            {integration.name}
          </h3>
          <span className="rounded-lg bg-(--mkt-wash) px-2 py-1 text-[0.8125rem] font-medium text-(--mkt-ink-soft)">
            {integration.category}
          </span>
        </div>
        <p className="mkt-body mt-2 text-pretty">
          {integration.description} {flow}
        </p>
      </div>

      {current && (
        <div className="mt-auto border-t border-(--mkt-line) pt-2">
          <div className="flex flex-wrap items-center justify-between gap-x-2">
            <p className="m-0 text-sm font-medium">Sample activity</p>
            {events.length > 1 && (
              <div className="flex gap-1.5">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={running ? "Pause activity" : "Play activity"}
                  onClick={() => setPlaying(!running)}
                >
                  {running ? <PauseFilled aria-hidden="true" /> : <PlayFilled aria-hidden="true" />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Next event"
                  onClick={() => {
                    setPlaying(false)
                    setTick(tick + 1)
                  }}
                >
                  <ArrowRight strokeWidth={1.75} aria-hidden="true" />
                </Button>
              </div>
            )}
          </div>
          <ol
            aria-label={`Between ${integration.name} and Recto`}
            aria-live={running ? "off" : "polite"}
            className="m-0 list-none p-0"
          >
            {Array.from({ length: Math.min(events.length, 3) }, (_, i) => {
              const index = (first + i) % events.length
              const event = events[index]
              const sent = event.direction === "out"
              const Icon = sent ? ArrowLeft : ArrowRight
              return (
                <li key={index} className="flex items-center gap-3 py-1.5">
                  <span
                    className={cn(
                      "grid size-7 shrink-0 place-items-center rounded-full",
                      i === 0
                        ? "bg-(--mkt-accent-wash) text-(--mkt-accent-ink)"
                        : "bg-(--mkt-wash) text-(--mkt-ink-soft)"
                    )}
                  >
                    <Icon aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
                  </span>
                  <span className="min-w-0 text-sm">
                    <span className="block font-medium [overflow-wrap:anywhere]">{event.item}</span>
                    <span className="sr-only">
                      {sent ? `From Recto to ${integration.name}. ` : `From ${integration.name} to Recto. `}
                    </span>
                    <span className="block text-(--mkt-ink-soft) [overflow-wrap:anywhere]">{event.result}</span>
                  </span>
                </li>
              )
            })}
          </ol>
        </div>
      )}
    </div>
  )
}

function Setup({
  tool,
  saved,
  events,
  onSave,
}: {
  tool: DirectoryIntegration
  saved?: Direction[]
  events: IntegrationEvent[]
  onSave: (next?: Direction[]) => void
}) {
  const options = Array.from(new Set(events.map((event) => event.direction)))
  const [chosen, setChosen] = React.useState<Direction[]>(saved ?? options)
  const { action, guide, name } = tool
  const button = "w-full rounded-xl whitespace-normal"
  if (action)
    return (
      <Button
        size="lg"
        className={button}
        render={
          <a
            href={action.href}
            target={action.external ? "_blank" : undefined}
            rel={action.external ? "noopener noreferrer" : undefined}
          />
        }
      >
        {action.label === "Install"
          ? `Connect ${name}`
          : action.label === "Docs"
            ? "Read the docs"
            : action.label}
        {action.external && (
          <>
            <ArrowUpRight aria-hidden="true" />
            <span className="sr-only"> (opens in a new tab)</span>
          </>
        )}
      </Button>
    )
  if (!guide && options.length === 0) return null
  return (
    <Dialog
      onOpenChange={(open) => {
        if (open) setChosen(saved ?? options)
      }}
    >
      <DialogTrigger render={<Button size="lg" className={button} variant={saved ? "outline" : "default"} />}>
        {guide ? (
          <>
            <BookOpen aria-hidden="true" />
            Read the guide
          </>
        ) : saved ? (
          <>
            <CircleCheck aria-hidden="true" strokeWidth={2} />
            Edit connection
          </>
        ) : (
          <>
            <Link2 strokeWidth={1.8} aria-hidden="true" />
            Preview connection
          </>
        )}
      </DialogTrigger>
      <DialogPopup className="w-[28rem] max-w-[calc(100vw-1.5rem)] rounded-[22px]">
        <div className="p-5 sm:p-7">
          <span
            aria-hidden="true"
            className="mb-5 grid size-14 place-items-center rounded-[26%] bg-white text-black shadow-(--mkt-frame-shadow)"
          >
            <span className="grid size-[59%] place-items-center [&>svg]:size-full">{tool.mark}</span>
          </span>
          <DialogTitle className="text-[1.375rem] tracking-tight">
            {guide ? `${name} setup` : `Connect ${name}`}
          </DialogTitle>
          {guide ? (
            <>
              <DialogDescription className="mt-2">
                {tool.description} Here’s how it works in this example.
              </DialogDescription>
              <ol className="my-5 list-decimal space-y-3 ps-5 text-[0.9375rem]">
                {guide.steps.map((step) => (
                  <li key={step} className="ps-1.5">
                    {step}
                  </li>
                ))}
              </ol>
              <pre className="rounded-xl bg-(--mkt-wash) p-4 font-mono text-[0.8125rem] whitespace-pre-wrap [overflow-wrap:anywhere]">
                {guide.sample}
              </pre>
            </>
          ) : (
            <>
              <DialogDescription className="mt-2">
                Choose what appears in the activity preview. This demo stays on this page and never accesses
                your account.
              </DialogDescription>
              <div className="my-6 grid gap-2">
                {options.map((direction) => (
                  <label
                    key={direction}
                    className="flex cursor-pointer items-center gap-3 rounded-xl border border-(--mkt-line) px-3.5 py-3"
                  >
                    <Checkbox
                      checked={chosen.includes(direction)}
                      onCheckedChange={(checked) =>
                        setChosen((previous) =>
                          checked ? [...previous, direction] : previous.filter((item) => item !== direction)
                        )
                      }
                    />
                    <span className="text-[0.9375rem] font-medium">
                      {direction === "in" ? `${name} to Recto` : `Recto to ${name}`}
                      <span className="mt-0.5 block text-sm font-normal text-(--mkt-ink-soft) [overflow-wrap:anywhere]">
                        {events.find((event) => event.direction === direction)?.item}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2">
                {saved && (
                  <DialogClose
                    render={<Button className="me-auto" variant="ghost" onClick={() => onSave(undefined)} />}
                  >
                    Disconnect
                  </DialogClose>
                )}
                <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
                <DialogClose
                  disabled={!chosen.length}
                  render={
                    <Button
                      onClick={() => {
                        if (chosen.length) onSave(chosen)
                      }}
                    />
                  }
                >
                  Apply preview
                </DialogClose>
              </div>
            </>
          )}
        </div>
      </DialogPopup>
    </Dialog>
  )
}

export type { DirectoryIntegration, IntegrationEvent, IntegrationsDirectoryProps }
