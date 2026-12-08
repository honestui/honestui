"use client"

import * as React from "react"
import {
  ArrowRight as ArrowRightIcon,
  Box as BoxIcon,
  Cloud as CloudIcon,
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
}

interface IntegrationsDirectoryProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** The filter labels, in order. "All" is added in front. */
  categories?: string[]
  integrations?: DirectoryIntegration[]
  /** One line per category on what moves between the tool and the product. */
  flows?: Record<string, string>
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

/**
 * A shelf of integrations beside a panel for the one you pick. A search
 * field and category filters narrow the shelf in place, and a missing one is
 * named instead of going blank.
 */
export function IntegrationsDirectory({
  title = "Connect Recto to the rest of your week.",
  description = "Sixteen integrations, each set up in a minute. Most need nothing more than a sign-in.",
  categories = DEFAULT_CATEGORIES,
  integrations = DEFAULT_INTEGRATIONS,
  flows = DEFAULT_FLOWS,
  request = { label: "Ask for one", href: "#request" },
  id,
  className,
}: IntegrationsDirectoryProps) {
  const titleId = React.useId()
  const panelId = React.useId()
  const [query, setQuery] = React.useState("")
  const [category, setCategory] = React.useState(ALL)
  const [selected, setSelected] = React.useState(integrations[0]?.name)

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

  const scope = category === ALL ? "" : `${category} `
  const count = `${shown.length} ${scope}${shown.length === 1 ? "integration" : "integrations"}`

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading align="split" titleId={titleId} title={title} description={description} />

        <div className="mkt-form mt-(--mkt-head-gap) flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <InputGroup className="h-11 lg:max-w-[22rem]">
            <InputGroupAddon>
              <SearchIcon className="size-4" aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              aria-label="Search integrations"
              placeholder="Search integrations"
              autoComplete="off"
              value={query}
              onChange={(event) => setQuery(event.currentTarget.value)}
            />
          </InputGroup>

          <div className="-mx-(--mkt-gutter) overflow-x-auto px-(--mkt-gutter) [scrollbar-width:none] lg:mx-0 lg:px-0">
            <ToggleGroup
              aria-label="Category"
              value={[category]}
              onValueChange={(next: string[]) => {
                if (next[0]) setCategory(next[0])
              }}
            >
              {[ALL, ...categories].map((name) => (
                <Toggle key={name} value={name} className="px-3.5 [font-size:0.875rem]">
                  {name}
                </Toggle>
              ))}
            </ToggleGroup>
          </div>
        </div>

        <p aria-live="polite" className="mkt-meta mt-8 mb-4 tabular-nums">
          {count}
        </p>

        {shown.length > 0 && active ? (
          <div className="grid gap-x-(--mkt-column-gap) gap-y-6 lg:grid-cols-12 lg:items-start">
            {/* The shelf. Each tile is a button that opens its panel. */}
            <ul className="order-2 m-0 grid list-none grid-cols-3 gap-2 p-0 sm:grid-cols-4 lg:order-1 lg:col-span-7">
              {shown.map((item) => {
                const on = item.name === active.name
                return (
                  <li key={item.name} className="mkt-swap">
                    <button
                      type="button"
                      aria-pressed={on}
                      aria-controls={panelId}
                      onClick={() => {
                        setSelected(item.name)
                        // On narrow screens the panel sits above the shelf, so bring it back.
                        const panel = document.getElementById(panelId)
                        if (panel && !window.matchMedia("(min-width: 64rem)").matches) {
                          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
                          panel.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" })
                        }
                      }}
                      className={cn(
                        "group/tile flex aspect-square w-full cursor-pointer flex-col justify-between rounded-(--mkt-radius-panel) border-0 p-3.5 text-start outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2 sm:p-4",
                        "motion-safe:transition-[background-color,color,translate] motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                        on
                          ? "bg-(--mkt-ink) text-(--mkt-paper)"
                          : "bg-(--mkt-wash) text-(--mkt-ink) hover:-translate-y-0.5 hover:bg-(--mkt-line-strong)"
                      )}
                    >
                      <span aria-hidden="true">{item.mark}</span>
                      <span className="text-[0.875rem] leading-[1.2] tracking-[-0.01em] [font-weight:500] [overflow-wrap:anywhere]">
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
              aria-live="polite"
              aria-label={active.name}
              className="order-1 rounded-(--mkt-radius-panel) bg-(--mkt-accent-wash) p-6 sm:p-8 lg:sticky lg:top-6 lg:order-2 lg:col-span-5"
            >
              {/* A small diagram: the tool, the line between, and Recto. */}
              <div aria-hidden="true" className="flex items-center gap-3">
                <span key={active.name} className="mkt-swap grid size-16 place-items-center rounded-[1.125rem] bg-(--mkt-frame) text-(--mkt-ink) shadow-(--mkt-frame-shadow) [&_svg]:size-7">
                  {active.mark}
                </span>
                <span className="h-0 flex-1 border-t-[1.5px] border-dashed border-(--mkt-accent-ink) opacity-60" />
                <span className="grid size-16 place-items-center rounded-[1.125rem] bg-(--mkt-ink) text-(--mkt-paper)">
                  <RectoMark className="size-7" />
                </span>
              </div>

              <div key={active.name} className="mkt-swap mt-8">
                <p className="mkt-meta text-(--mkt-accent-ink)">{active.category}</p>
                <h3
                  data-slot="integration-name"
                  className="mt-1 text-(length:--mkt-size-section) leading-[1.05] tracking-[-0.035em] text-(--mkt-ink) [font-weight:500]"
                >
                  {active.name}
                </h3>
                <p className="mkt-lead mt-4 text-(--mkt-ink)">{active.description}</p>
                {flows[active.category] && <p className="mkt-body mt-3">{flows[active.category]}</p>}
                <div className="mt-7 flex flex-wrap items-center gap-2">
                  <Button size="lg" render={<a href={active.action.href} />}>
                    {active.action.label === "Docs" ? "Read the docs" : `Connect ${active.name}`}
                  </Button>
                </div>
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
                }}
              >
                Clear search
              </Button>
            </div>
          </div>
        )}
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { DirectoryIntegration, IntegrationsDirectoryProps }
