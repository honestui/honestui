"use client"

import * as React from "react"
import { flushSync } from "react-dom"
import {
  ArrowLeft as ArrowLeftIcon,
  ArrowRight as ArrowRightIcon,
  Box as BoxIcon,
  Cloud as CloudIcon,
  FileText as FileTextIcon,
  GitBranch as GitBranchIcon,
  Hash as HashIcon,
  HardDrive as HardDriveIcon,
  MessageSquare as MessageSquareIcon,
  Orbit as OrbitIcon,
  Package as PackageIcon,
  PenLine as PenLineIcon,
  Search as SearchIcon,
  Share2 as ShareIcon,
  Signature as SignatureIcon,
  Target as TargetIcon,
  Ticket as TicketIcon,
  Users as UsersIcon,
  Webhook as WebhookIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { RectoMark } from "@/registry/default/marketing/foundation/example-brands"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingLink } from "@/registry/default/marketing/foundation/types"
import { Button } from "@/registry/default/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/registry/default/ui/input-group"
import { Toggle, ToggleGroup } from "@/registry/default/ui/toggle-group"

interface DirectoryIntegration {
  name: string
  /** A small monochrome mark. Use the tool's own logo when you have the right to. */
  mark: React.ReactNode
  /** One line on what it does with your documents. */
  description: string
  /** Must match one of `categories`. */
  category: string
  /** `Install` for a one-click setup, `Docs` for one you build. */
  action: MarketingLink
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

const icon = "size-6"
const install = (name: string): MarketingLink => ({
  label: "Install",
  href: `#install-${name.toLowerCase().replace(/[^a-z]+/g, "-")}`,
})
const docs = (name: string): MarketingLink => ({
  label: "Docs",
  href: `#docs-${name.toLowerCase().replace(/[^a-z]+/g, "-")}`,
})

const DEFAULT_CATEGORIES = ["Storage", "Chat", "Signing", "CRM", "Developer"]

const DEFAULT_INTEGRATIONS: DirectoryIntegration[] = [
  { name: "Google Drive", category: "Storage", mark: <HardDriveIcon className={icon} strokeWidth={1.5} />, description: "Start a review from any file or folder.", action: install("Google Drive") },
  { name: "Dropbox", category: "Storage", mark: <PackageIcon className={icon} strokeWidth={1.5} />, description: "Save signed copies beside the original.", action: install("Dropbox") },
  { name: "Box", category: "Storage", mark: <BoxIcon className={icon} strokeWidth={1.5} />, description: "Keep Box retention rules on approved files.", action: install("Box") },
  { name: "SharePoint", category: "Storage", mark: <ShareIcon className={icon} strokeWidth={1.5} />, description: "Approve documents without leaving the library.", action: install("SharePoint") },
  { name: "Slack", category: "Chat", mark: <HashIcon className={icon} strokeWidth={1.5} />, description: "Approve or comment from a channel thread.", action: install("Slack") },
  { name: "Microsoft Teams", category: "Chat", mark: <UsersIcon className={icon} strokeWidth={1.5} />, description: "Requests arrive as cards in your team’s chat.", action: install("Microsoft Teams") },
  { name: "Google Chat", category: "Chat", mark: <MessageSquareIcon className={icon} strokeWidth={1.5} />, description: "A daily note of what is waiting on you.", action: install("Google Chat") },
  { name: "DocuSign", category: "Signing", mark: <SignatureIcon className={icon} strokeWidth={1.5} />, description: "Send the locked version for signature.", action: install("DocuSign") },
  { name: "Dropbox Sign", category: "Signing", mark: <PenLineIcon className={icon} strokeWidth={1.5} />, description: "Signatures land back on the approval record.", action: install("Dropbox Sign") },
  { name: "Adobe Acrobat Sign", category: "Signing", mark: <SignatureIcon className={icon} strokeWidth={1.5} />, description: "Use your existing Acrobat templates.", action: install("Adobe Acrobat Sign") },
  { name: "Salesforce", category: "CRM", mark: <CloudIcon className={icon} strokeWidth={1.5} />, description: "Open a contract review from a deal stage.", action: install("Salesforce") },
  { name: "HubSpot", category: "CRM", mark: <OrbitIcon className={icon} strokeWidth={1.5} />, description: "Show approval status on every deal.", action: install("HubSpot") },
  { name: "Pipedrive", category: "CRM", mark: <TargetIcon className={icon} strokeWidth={1.5} />, description: "Attach approved quotes to the deal.", action: install("Pipedrive") },
  { name: "Jira", category: "Developer", mark: <TicketIcon className={icon} strokeWidth={1.5} />, description: "Open a ticket when an approval stalls.", action: install("Jira") },
  { name: "GitHub", category: "Developer", mark: <GitBranchIcon className={icon} strokeWidth={1.5} />, description: "Require sign-off before policy files merge.", action: docs("GitHub") },
  { name: "Webhooks", category: "Developer", mark: <WebhookIcon className={icon} strokeWidth={1.5} />, description: "Get an event for every view and approval.", action: docs("Webhooks") },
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

/** How often a new event moves along the line, in milliseconds. */
const EVERY = 2600

/**
 * A shelf of integrations beside a panel for the one you pick. The panel
 * draws the tool and the product with what moves between them, live. A
 * search field and category filters narrow the shelf in place, and a missing
 * one is named instead of going blank.
 */
export function IntegrationsDirectory({
  title = "Connect Recto to the rest of your week.",
  description = "Sixteen integrations, each set up in a minute. Most need nothing more than a sign-in.",
  categories = DEFAULT_CATEGORIES,
  integrations = DEFAULT_INTEGRATIONS,
  flows = DEFAULT_FLOWS,
  events = DEFAULT_EVENTS,
  request = { label: "Ask for one", href: "#request" },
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

  const needle = query.trim().toLowerCase()
  const shown = integrations.filter(
    (item) =>
      (category === ALL || item.category === category) &&
      (!needle ||
        item.name.toLowerCase().includes(needle) ||
        item.description.toLowerCase().includes(needle) ||
        item.category.toLowerCase().includes(needle))
  )

  // The shelf keeps the height it has with everything shown, so on wide
  // screens filtering down to a few tools, or none, never pulls the page up.
  const shelfRef = React.useRef<HTMLDivElement>(null)
  const [floor, setFloor] = React.useState<number>()
  const full = shown.length === integrations.length
  React.useLayoutEffect(() => {
    const content = shelfRef.current?.firstElementChild as HTMLElement | null
    if (!full || !content || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(() => setFloor(content.offsetHeight))
    observer.observe(content)
    return () => observer.disconnect()
  }, [full])

  // The panel follows the selection, or the first match when a filter hides it.
  const active = shown.find((item) => item.name === selected) ?? shown[0]

  const scope = category === ALL ? "" : `${category} `
  const count = `${shown.length} ${scope}${shown.length === 1 ? "integration" : "integrations"}`

  const choose = (name: string, tileMark: HTMLElement | null) => {
    const panelMark = panelMarkRef.current
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const wide = window.matchMedia("(min-width: 64rem)").matches
    // The tile's mark travels into the panel, so the two read as one thing.
    if (wide && !reduce && tileMark && panelMark && "startViewTransition" in document && name !== active?.name) {
      panelMark.style.viewTransitionName = "none"
      tileMark.style.viewTransitionName = morph
      document.startViewTransition(() => {
        tileMark.style.viewTransitionName = ""
        flushSync(() => setSelected(name))
        if (panelMarkRef.current) panelMarkRef.current.style.viewTransitionName = morph
      }).finished.finally(() => {
        if (panelMarkRef.current) panelMarkRef.current.style.viewTransitionName = ""
      })
    } else {
      setSelected(name)
    }
    // On narrow screens the panel sits above the shelf, so bring it back.
    const panel = document.getElementById(panelId)
    if (panel && !wide) {
      panel.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" })
    }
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
          <InputGroup className="h-11 lg:max-w-[22rem]">
            <InputGroupAddon>
              <SearchIcon className="size-4" aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              ref={search}
              type="search"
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
          </InputGroup>

          <div className="min-w-0">
            <ToggleGroup
              aria-label="Category"
              className="flex h-auto max-w-full flex-wrap gap-1"
              value={[category]}
              onValueChange={(next: string[]) => {
                if (next[0]) setCategory(next[0])
              }}
            >
              {[ALL, ...categories].map((name) => (
                <Toggle key={name} value={name} className="min-h-9 px-3 [font-size:0.875rem] sm:px-3.5">
                  {name}
                </Toggle>
              ))}
            </ToggleGroup>
          </div>
        </div>

        <div className="mt-4 flex min-h-9 items-center justify-between gap-3">
          <p aria-live="polite" className="mkt-meta tabular-nums">{count}</p>
          {(category !== ALL || query) && shown.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => {
              setQuery("")
              setCategory(ALL)
              search.current?.focus()
            }}>
              Clear filters
            </Button>
          )}
        </div>

        <div
          ref={shelfRef}
          className="mt-3 lg:min-h-(--shelf-floor)"
          style={{ "--shelf-floor": floor ? `${floor}px` : undefined } as React.CSSProperties}
        >
          {shown.length > 0 && active ? (
            <div className="grid grid-cols-[minmax(0,1fr)] gap-x-(--mkt-column-gap) gap-y-6 lg:grid-cols-12 lg:items-start">
              {/* The shelf. Each tile is a button that opens its panel. */}
              {/* A full shelf stretches to the panel beside it, so both end on one line. */}
              <ul
                className={cn(
                  "order-2 m-0 grid list-none grid-cols-2 gap-2 p-0 min-[30rem]:grid-cols-3 sm:grid-cols-4 lg:order-1 lg:col-span-7",
                  shown.length >= 12 && "lg:auto-rows-fr lg:self-stretch"
                )}
              >
                {shown.map((item) => {
                  const on = item.name === active.name
                  return (
                    <li key={item.name} className="mkt-swap lg:min-h-0">
                      <button
                        type="button"
                        aria-pressed={on}
                        aria-controls={panelId}
                        onClick={(event) =>
                          choose(item.name, event.currentTarget.querySelector<HTMLElement>("[data-mark]"))
                        }
                        className={cn(
                          "group/tile flex min-h-28 gap-2 min-[30rem]:aspect-square w-full cursor-pointer flex-col justify-between rounded-(--mkt-radius-panel) border-0 p-3 text-start outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2 sm:aspect-[5/4] sm:p-3.5",
                          shown.length >= 12 && "lg:aspect-auto lg:h-full lg:min-h-[7.5rem]",
                          "motion-safe:transition-[background-color,color,box-shadow] motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                          on
                            ? "bg-(--mkt-accent-wash) text-(--mkt-accent-ink) shadow-[inset_0_0_0_1px_var(--mkt-accent)]"
                            : "bg-(--mkt-wash) text-(--mkt-ink) hover:bg-[color-mix(in_oklch,var(--mkt-wash),var(--mkt-ink)_6%)] active:bg-[color-mix(in_oklch,var(--mkt-wash),var(--mkt-ink)_9%)]"
                        )}
                      >
                        {/* The same small frame the panel draws, at tile size. */}
                        <span
                          data-mark
                          aria-hidden="true"
                          className={cn(
                            "grid size-9 place-items-center rounded-(--mkt-radius-control) bg-(--mkt-frame) shadow-(--mkt-frame-shadow) [&_svg]:size-[1.125rem]",
                            on ? "text-(--mkt-accent-ink)" : "text-(--mkt-ink)"
                          )}
                        >
                          {item.mark}
                        </span>
                        <span className="text-[0.875rem] leading-5 tracking-[-0.01em] [font-weight:500] [overflow-wrap:anywhere] sm:text-[0.9375rem]">
                          {item.name}
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>

              {/* The panel for the selected tool, held in view while the shelf scrolls. */}
              <section
                id={panelId}
                aria-label={active.name}
                tabIndex={-1}
                className="order-1 scroll-mt-6 focus-visible:[outline:var(--hui-focus-ring)] rounded-(--mkt-radius-panel) border border-(--mkt-line) bg-(--mkt-frame) p-5 sm:p-7 lg:sticky lg:top-6 lg:order-2 lg:col-span-5"
              >
                <span aria-live="polite" className="sr-only">
                  {active.name} selected.
                </span>
                <IntegrationFlow
                  key={`flow-${active.name}`}
                  integration={active}
                  events={active.events ?? events[active.category] ?? []}
                  onMark={setPanelMark}
                >
                  {/*
                   * Every tool's words sit unseen in the same cell, so the
                   * panel is as tall as the longest and choosing never moves
                   * the page.
                   */}
                  <div className="mt-6 grid">
                    {integrations.map((item) => (
                      <div key={item.name} aria-hidden="true" className="invisible [grid-area:1/1]">
                        <p className="mkt-meta">{item.category}</p>
                        <p className="m-0 mt-1 text-(length:--mkt-size-title) leading-[1.15] tracking-[-0.025em] [font-weight:500]">
                          {item.name}
                        </p>
                        <p className="mkt-body mt-2">{item.description}</p>
                        {flows[item.category] && <p className="mkt-body mt-1">{flows[item.category]}</p>}
                      </div>
                    ))}
                    <div key={active.name} className="mkt-swap [grid-area:1/1]">
                      <p className="mkt-meta">{active.category}</p>
                      <h3
                        data-slot="integration-name"
                        className="mt-1 text-(length:--mkt-size-title) leading-[1.15] tracking-[-0.025em] text-(--mkt-ink) [font-weight:500]"
                      >
                        {active.name}
                      </h3>
                      <p className="mkt-body mt-2 text-(--mkt-ink)">{active.description}</p>
                      {flows[active.category] && <p className="mkt-body mt-1">{flows[active.category]}</p>}
                    </div>
                  </div>
                </IntegrationFlow>
                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <Button size="lg" render={<a href={active.action.href} />}>
                    {active.action.label === "Docs" ? "Read the docs" : `Connect ${active.name}`}
                  </Button>
                </div>
              </section>
            </div>
          ) : (
            <div className="flex flex-col items-start gap-5 py-14 sm:py-20">
              <p className="mkt-title m-0 max-w-[30ch] text-(--mkt-ink) [overflow-wrap:anywhere]">
                {needle
                  ? `No ${scope}integration named “${query.trim()}”.`
                  : `No ${scope}integrations yet.`}
              </p>
              <p className="mkt-body m-0 max-w-[40ch]">
                Tell us what you use and we’ll write back when it’s ready. Most requests ship within a quarter.
              </p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <Button variant="default" render={<a href={request.href} />}>
                  {request.label}
                  <ArrowRightIcon aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setQuery("")
                    setCategory(ALL)
                    search.current?.focus()
                  }}
                >
                  Clear search
                </Button>
              </div>
            </div>
          )}
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

/**
 * The tool, the line between, and Recto, with each event travelling along
 * the line and landing in a short log underneath. Pauses off screen.
 */
function IntegrationFlow({
  integration,
  events,
  onMark,
  children,
}: {
  integration: DirectoryIntegration
  events: IntegrationEvent[]
  /** Hands the tool's mark to the parent, for the move from tile to panel. */
  onMark: (node: HTMLSpanElement | null) => void
  /** Set between the diagram and the log. */
  children?: React.ReactNode
}) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const chipRef = React.useRef<HTMLSpanElement>(null)
  const toolRef = React.useRef<HTMLSpanElement>(null)
  const productRef = React.useRef<HTMLSpanElement>(null)
  // How many events have moved since this tool was chosen.
  const [tick, setTick] = React.useState(0)
  const still = useReducedMotion() || events.length === 0

  React.useEffect(() => {
    if (still) return
    let visible = false
    let timer: number | undefined
    const run = () => {
      window.clearTimeout(timer)
      if (!visible || document.hidden) return
      timer = window.setTimeout(() => {
        setTick((n) => n + 1)
        run()
      }, EVERY)
    }
    const observer = new IntersectionObserver(([entry]) => {
      const was = visible
      visible = Boolean(entry?.isIntersecting)
      if (visible && !was) {
        setTick((n) => (n === 0 ? 1 : n))
        run()
      }
      if (!visible) window.clearTimeout(timer)
    })
    if (rootRef.current) observer.observe(rootRef.current)
    document.addEventListener("visibilitychange", run)
    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", run)
      window.clearTimeout(timer)
    }
  }, [still])

  const current = tick > 0 ? events[(tick + 2) % events.length] : undefined

  // Send the chip along the line, and nudge whichever end receives it.
  React.useEffect(() => {
    const chip = chipRef.current
    if (!chip || !current) return
    const forward = current.direction === "in"
    const from = { left: "0%", transform: "translateX(0%)" }
    const to = { left: "100%", transform: "translateX(-100%)" }
    chip.animate(
      [
        { ...(forward ? from : to), opacity: 0 },
        { opacity: 1, offset: 0.12 },
        { opacity: 1, offset: 0.86 },
        { ...(forward ? to : from), opacity: 0 },
      ],
      { duration: 1500, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "both" }
    )
    const target = forward ? productRef.current : toolRef.current
    target?.animate(
      [{ scale: 1 }, { scale: 1.07 }, { scale: 1 }],
      { duration: 360, delay: 1300, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    )
  }, [tick, current])

  // The newest event first, three in view, so the panel never changes height.
  // The rows before the first move stand for what happened earlier.
  const newest = tick + 2
  const log = (events.length === 0 ? [] : still ? [2, 1, 0] : [newest, newest - 1, newest - 2]).map((n, i) => ({
    event: events[n % events.length]!,
    key: n,
    age: still ? -1 : tick === 0 ? i + 1 : i,
  }))
  const logId = React.useId()

  return (
    <div ref={rootRef}>
      <div aria-hidden="true" className="flex items-center gap-3">
        <span
          ref={(node) => {
            toolRef.current = node
            onMark(node)
          }}
          className="grid size-14 shrink-0 place-items-center rounded-(--mkt-radius-frame) bg-(--mkt-frame) text-(--mkt-accent-ink) shadow-(--mkt-frame-shadow) [&_svg]:size-6"
        >
          {integration.mark}
        </span>
        <span className="relative h-7 flex-1">
          <span className="absolute inset-x-0 top-1/2 h-px bg-[color-mix(in_oklch,var(--mkt-accent)_35%,transparent)]" />
          {current && !still && (
            <span
              ref={chipRef}
              key={tick}
              className="absolute top-0 flex h-7 max-w-[min(11rem,100%)] items-center gap-1.5 rounded-full bg-(--mkt-frame) px-2.5 text-[0.8125rem] leading-none whitespace-nowrap text-(--mkt-ink) shadow-(--mkt-frame-shadow)"
              style={{ opacity: 0 }}
            >
              <FileTextIcon className="size-3.5 shrink-0 text-(--mkt-accent-ink)" strokeWidth={1.75} />
              <span className="truncate">{current.item}</span>
            </span>
          )}
        </span>
        <span
          ref={productRef}
          className="grid size-14 shrink-0 place-items-center rounded-(--mkt-radius-frame) bg-(--mkt-ink) text-(--mkt-paper)"
        >
          <RectoMark className="size-6" />
        </span>
      </div>

      {children}

      {/* What has moved, newest first. */}
      <p hidden={log.length === 0} className="mkt-meta mt-6 mb-1 [font-weight:500] text-(--mkt-ink)" id={logId}>
        Between {integration.name} and Recto
      </p>
      <ol aria-labelledby={logId} className="m-0 flex list-none flex-col p-0">
        {log.map(({ event, key, age }) => {
          const inbound = event.direction === "in"
          return (
            <li
              key={key}
              className={cn(
                "flex items-center gap-3 border-t border-(--mkt-line) py-2.5 first:border-t-0",
                age === 0 && tick > 0 && "mkt-swap"
              )}
            >
              <span
                aria-hidden="true"
                className="grid size-6 shrink-0 place-items-center rounded-full bg-(--mkt-frame) text-(--mkt-accent-ink)"
              >
                {inbound ? (
                  <ArrowRightIcon className="size-3.5" strokeWidth={1.75} />
                ) : (
                  <ArrowLeftIcon className="size-3.5" strokeWidth={1.75} />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[0.875rem] leading-5 text-(--mkt-ink) [font-weight:500]">
                  {event.item}
                </span>
                <span className="block truncate text-[0.8125rem] leading-5 text-(--mkt-ink-soft)">
                  <span className="sr-only">{inbound ? `From ${integration.name} to Recto: ` : `From Recto to ${integration.name}: `}</span>
                  {event.result}
                </span>
              </span>
              {age >= 0 && (
                <span className="mkt-meta shrink-0 tabular-nums">
                  {age === 0 ? "Now" : `${Math.round((age * EVERY) / 1000)} s ago`}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

const MOTION_QUERY = "(prefers-reduced-motion: reduce)"

function useReducedMotion() {
  return React.useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(MOTION_QUERY)
      query.addEventListener("change", onChange)
      return () => query.removeEventListener("change", onChange)
    },
    () => window.matchMedia(MOTION_QUERY).matches,
    () => false
  )
}

export type { DirectoryIntegration, IntegrationEvent, IntegrationsDirectoryProps }
