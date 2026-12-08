"use client"

import * as React from "react"
import {
  Cloud as CloudIcon,
  Hash as HashIcon,
  Mail as MailIcon,
  NotebookText as NotebookIcon,
  Package as PackageIcon,
  Signature as SignatureIcon,
  Ticket as TicketIcon,
  Triangle as TriangleIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { AnimatedBeam } from "@/registry/default/animated/animated-beam"
import { RectoMark } from "@/registry/default/marketing/foundation/example-brands"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"

interface HubTool {
  name: string
  /** A small monochrome mark. Use the tool's own logo when you have the right to. */
  mark: React.ReactNode
  /** One sentence on what moves between the tool and the product. */
  syncs: string
  /** `in` tools sit on the left and send to the product; `out` tools sit on the right. */
  side: "in" | "out"
}

interface IntegrationsHubProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** The mark in the middle tile. */
  product?: { name: string; mark: React.ReactNode }
  /** Three or four on each side read best. */
  tools?: HubTool[]
  /** Shown under the diagram until a tool is chosen. */
  hint?: string
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const icon = "size-[1.375rem]"

const DEFAULT_TOOLS: HubTool[] = [
  {
    name: "Google Drive",
    mark: <TriangleIcon className={icon} strokeWidth={1.5} />,
    syncs: "Drop a file in the Contracts folder and it becomes a review request, with the folder’s owner as first reviewer.",
    side: "in",
  },
  {
    name: "Salesforce",
    mark: <CloudIcon className={icon} strokeWidth={1.5} />,
    syncs: "A deal that reaches Contract stage opens an MSA review with the account’s terms already filled in.",
    side: "in",
  },
  {
    name: "Notion",
    mark: <NotebookIcon className={icon} strokeWidth={1.5} />,
    syncs: "Policy pages send their drafts for review, and link to the approved version once it’s signed off.",
    side: "in",
  },
  {
    name: "Dropbox",
    mark: <PackageIcon className={icon} strokeWidth={1.5} />,
    syncs: "Files from shared folders arrive with their history, and signed copies are saved back beside them.",
    side: "in",
  },
  {
    name: "Slack",
    mark: <HashIcon className={icon} strokeWidth={1.5} />,
    syncs: "Approvals post to #legal-review and wait for a reply. Reviewers approve from the thread.",
    side: "out",
  },
  {
    name: "DocuSign",
    mark: <SignatureIcon className={icon} strokeWidth={1.5} />,
    syncs: "When the last reviewer approves, the envelope goes out with the locked version and nothing else.",
    side: "out",
  },
  {
    name: "Jira",
    mark: <TicketIcon className={icon} strokeWidth={1.5} />,
    syncs: "A request stuck for three days opens a ticket for its owner, and closes it when the document moves.",
    side: "out",
  },
  {
    name: "Gmail",
    mark: <MailIcon className={icon} strokeWidth={1.5} />,
    syncs: "Reviewers outside your company approve from an email, without making an account.",
    side: "out",
  },
]

const tile =
  "grid size-12 shrink-0 place-items-center rounded-[0.75rem] border-[0.5px] bg-(--mkt-frame) transition-[color,border-color,box-shadow] duration-200 motion-reduce:transition-none"

/**
 * The product in the middle and the tools it connects to on either side,
 * joined by lines. Choosing a tool lights its line and says what it syncs.
 */
export function IntegrationsHub({
  title = "Recto sits between the tools you already use.",
  description = "Documents come in from where they’re written. Decisions go out to where people are.",
  product = { name: "Recto", mark: <RectoMark className="size-9" /> },
  tools = DEFAULT_TOOLS,
  hint = "Choose a tool to see what moves between it and Recto.",
  id,
  className,
}: IntegrationsHubProps) {
  const titleId = React.useId()
  const captionId = React.useId()
  const [active, setActive] = React.useState<number | null>(null)

  const containerRef = React.useRef<HTMLDivElement>(null)
  const centerRef = React.useRef<HTMLDivElement>(null)
  const refs = React.useMemo(
    () => tools.map(() => React.createRef<HTMLSpanElement>()),
    [tools]
  )

  const indexed = tools.map((tool, index) => ({ tool, index }))
  const sides = {
    in: indexed.filter(({ tool }) => tool.side === "in"),
    out: indexed.filter(({ tool }) => tool.side === "out"),
  }
  const current = active === null ? null : tools[active]

  const renderTool = ({ tool, index }: { tool: HubTool; index: number }) => {
    const on = active === index
    return (
      <li key={tool.name}>
        <button
          type="button"
          data-tool
          aria-pressed={on}
          aria-describedby={on ? captionId : undefined}
          onMouseEnter={() => setActive(index)}
          onFocus={() => setActive(index)}
          onClick={() => setActive(index)}
          className={cn(
            "group flex cursor-pointer items-center gap-3 rounded-[0.875rem] border-0 bg-transparent p-1 text-start outline-none focus-visible:[outline:var(--hui-focus-ring)]",
            tool.side === "in" && "flex-row-reverse text-end"
          )}
        >
          <span
            ref={refs[index]}
            className={cn(
              tile,
              on
                ? "border-(--mkt-accent) text-(--mkt-accent-ink) shadow-[0_0_0_3px_var(--mkt-accent-wash)]"
                : "border-(--mkt-line-strong) text-(--mkt-ink-soft) group-hover:text-(--mkt-ink)"
            )}
            aria-hidden="true"
          >
            {tool.mark}
          </span>
          <span
            className={cn(
              "text-[0.9375rem] leading-6 tracking-[-0.008em] transition-colors duration-200 motion-reduce:transition-none",
              on ? "text-(--mkt-ink) [font-weight:500]" : "text-(--mkt-ink-soft)"
            )}
          >
            {tool.name}
          </span>
        </button>
      </li>
    )
  }

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading
          align="center"
          titleId={titleId}
          title={title}
          description={description}
        />

        {/* The diagram, from a tablet up. */}
        <div className="mt-(--mkt-head-gap) hidden md:block">
          <div
            ref={containerRef}
            onMouseLeave={() => setActive(null)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setActive(null)
            }}
            className="relative mx-auto grid max-w-[62rem] grid-cols-[1fr_auto_1fr] items-center gap-x-[clamp(5rem,14vw,13rem)]"
          >
            {tools.map((tool, index) => {
              const on = active === index
              const dim = active !== null && !on
              return (
                <AnimatedBeam
                  key={tool.name}
                  containerRef={containerRef}
                  fromRef={tool.side === "in" ? refs[index] : centerRef}
                  toRef={tool.side === "in" ? centerRef : refs[index]}
                  duration={4.5}
                  delay={index * 0.55}
                  pathWidth={on ? 1.75 : 1}
                  pathColor={on ? "var(--mkt-accent)" : "var(--mkt-ink-faint)"}
                  pathOpacity={on ? 1 : dim ? 0.25 : 0.6}
                  gradientStartColor={dim ? "transparent" : "var(--mkt-accent)"}
                  gradientStopColor="color-mix(in oklch, var(--mkt-accent) 0%, transparent)"
                />
              )
            })}

            <ul className="relative m-0 flex list-none flex-col items-end gap-5 p-0">
              {sides.in.map(renderTool)}
            </ul>

            <div
              ref={centerRef}
              className="relative grid size-[5.5rem] place-items-center rounded-[1.25rem] border-[0.5px] border-(--mkt-line-strong) bg-(--mkt-frame) text-(--mkt-ink) shadow-(--mkt-frame-shadow)"
            >
              <span aria-hidden="true">{product.mark}</span>
              <span className="sr-only">{product.name}</span>
            </div>

            <ul className="relative m-0 flex list-none flex-col items-start gap-5 p-0">
              {sides.out.map(renderTool)}
            </ul>
          </div>

          <div
            id={captionId}
            aria-live="polite"
            className="mx-auto mt-12 flex min-h-[4.5rem] max-w-[36rem] flex-col items-center border-t-[0.5px] border-(--mkt-line-strong) pt-6 text-center"
          >
            {current ? (
              <p key={current.name} className="mkt-swap m-0">
                <span className="block text-[0.9375rem] leading-6 text-(--mkt-accent-ink) [font-weight:500]">
                  {current.side === "in" ? `${current.name} to ${product.name}` : `${product.name} to ${current.name}`}
                </span>
                <span className="mkt-lead mt-1 block text-(--mkt-ink)">{current.syncs}</span>
              </p>
            ) : (
              <p className="mkt-body m-0">{hint}</p>
            )}
          </div>
        </div>

        {/* A list on a phone, with every caption in view. */}
        <ul className="m-0 mt-(--mkt-head-gap) list-none border-t-[0.5px] border-(--mkt-line-strong) p-0 md:hidden">
          {tools.map((tool) => (
            <li
              key={tool.name}
              className="grid grid-cols-[auto_1fr] gap-x-4 border-b-[0.5px] border-(--mkt-line-strong) py-5"
            >
              <span className={cn(tile, "size-11 border-(--mkt-line-strong) text-(--mkt-ink-soft)")} aria-hidden="true">
                {tool.mark}
              </span>
              <div>
                <p className="m-0 text-[1rem] leading-6 text-(--mkt-ink) [font-weight:500]">
                  {tool.name}
                  <span className="mkt-meta ms-2 [font-weight:400]">
                    {tool.side === "in" ? `to ${product.name}` : `from ${product.name}`}
                  </span>
                </p>
                <p className="mkt-body mt-1">{tool.syncs}</p>
              </div>
            </li>
          ))}
        </ul>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { HubTool, IntegrationsHubProps }
