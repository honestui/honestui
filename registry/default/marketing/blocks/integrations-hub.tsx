"use client"

import * as React from "react"
import { ArrowLeft, ArrowRight, PauseFilled, PlayFilled } from "honestui/icons"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/default/ui/button"
import { INTEGRATION_MARKS as marks } from "@/registry/default/marketing/foundation/integration-marks"
import { useIntegrationMotion } from "@/registry/default/marketing/foundation/integration-motion"
import { RectoMark } from "@/registry/default/marketing/foundation/example-brands"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"

interface HubTool {
  name: string
  /** A square mark. Use the tool's own logo when you have the right to. */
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
  /** Shown under the caption while the diagram walks through the tools on its own. */
  hint?: string
  /** Walk through the tools in turn until someone selects one. On by default. */
  autoplay?: boolean
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_TOOLS: HubTool[] = [
  {
    name: "Google Drive",
    mark: marks.drive,
    syncs:
      "Drop a file in the Contracts folder and it becomes a review request, with the folder’s owner as first reviewer.",
    side: "in",
  },
  {
    name: "Salesforce",
    mark: marks.salesforce,
    syncs: "A deal that reaches Contract stage opens an MSA review with the account’s terms already filled in.",
    side: "in",
  },
  {
    name: "Notion",
    mark: marks.notion,
    syncs: "Policy pages send their drafts for review, and link to the approved version once it’s signed off.",
    side: "in",
  },
  {
    name: "Dropbox",
    mark: marks.dropbox,
    syncs: "Files from shared folders arrive with their history, and signed copies are saved back beside them.",
    side: "in",
  },
  {
    name: "Slack",
    mark: marks.slack,
    syncs: "Approvals post to #legal-review and wait for a reply. Reviewers approve from the thread.",
    side: "out",
  },
  {
    name: "DocuSign",
    mark: marks.docusign,
    syncs: "When the last reviewer approves, the envelope goes out with the locked version and nothing else.",
    side: "out",
  },
  {
    name: "Jira",
    mark: marks.jira,
    syncs:
      "A request stuck for three days opens a ticket for its owner, and closes it when the document moves.",
    side: "out",
  },
  {
    name: "Gmail",
    mark: marks.gmail,
    syncs: "Reviewers outside your company approve from an email, without making an account.",
    side: "out",
  },
]

// Incoming tools occupy the left half of the circle. Sending and receiving
// each get their own arc, even when the lists are different lengths.
function connections(tools: HubTool[]) {
  const counts = { in: 0, out: 0 }
  const totalIn = tools.filter((tool) => tool.side === "in").length
  return tools.map(({ side }) => {
    const count = side === "in" ? totalIn : tools.length - totalIn
    const phase = (counts[side]++ + 0.5) / count
    const angle = Math.PI * ((side === "in" ? 1.5 : 0.5) - phase)
    return {
      x: Number((50 + 38 * Math.cos(angle)).toFixed(4)),
      y: Number((50 + 38 * Math.sin(angle)).toFixed(4)),
    }
  })
}

export function IntegrationsHub({
  title = "Approvals where you work.",
  description = "Keep files where you write them. Get decisions wherever your team works.",
  product = { name: "Recto", mark: <RectoMark className="size-full" /> },
  tools = DEFAULT_TOOLS,
  hint,
  autoplay = true,
  id,
  className,
}: IntegrationsHubProps) {
  const titleId = React.useId()
  const captionId = React.useId()
  const { root, tick, setTick, running, setPlaying, reduced } = useIntegrationMotion(
    autoplay && tools.length > 1,
    5200
  )
  const active = tools.length ? tick % tools.length : 0
  const tool = tools[active]
  const points = connections(tools)
  const ring = ["in", "out"].every((side) => tools.filter((item) => item.side === side).length <= 5)
  const select = (index: number) => {
    setTick((index + tools.length) % tools.length)
    setPlaying(false)
  }
  const renderTool = (item: HubTool, index: number) => {
    const selected = active === index
    const { x, y } = points[index]
    return (
      <button
        aria-pressed={selected}
        aria-label={item.name}
        aria-describedby={selected ? captionId : undefined}
        type="button"
        key={item.name}
        data-tool
        onClick={() => select(index)}
        onKeyDown={(event) => {
          const next =
            event.key === "Home"
              ? 0
              : event.key === "End"
                ? tools.length - 1
                : ["ArrowLeft", "ArrowUp"].includes(event.key)
                  ? (index + tools.length - 1) % tools.length
                  : ["ArrowRight", "ArrowDown"].includes(event.key)
                    ? (index + 1) % tools.length
                    : null
          if (next === null) return
          event.preventDefault()
          select(next)
          event.currentTarget.parentElement
            ?.querySelectorAll<HTMLButtonElement>("[data-tool]")
            [next]?.focus({ preventScroll: true })
        }}
        style={ring ? { left: `${x}%`, top: `${y}%` } : undefined}
        className={cn(
          "group/tool grid cursor-pointer place-items-center rounded-[26%] bg-white text-[#151821] shadow-[inset_0_-2px_4px_#1018330b,0_0_0_1px_#08153312,0_3px_5px_#1422490b,0_16px_26px_-10px_#0f1c492e] outline-offset-4 focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-[scale,box-shadow] motion-safe:duration-300 motion-safe:ease-out",
          ring ? "absolute size-[15%] min-h-11 min-w-11 -translate-1/2" : "relative size-14 sm:size-16",
          selected
            ? "scale-110 ring-2 ring-(--mkt-accent) ring-offset-4 ring-offset-(--mkt-paper)"
            : "hover:scale-105"
        )}
      >
        <span aria-hidden="true" className="grid size-[52%] place-items-center [&>svg]:size-full">
          {item.mark}
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[calc(100%+12px)] z-10 hidden w-max max-w-[7rem] rounded-lg bg-(--mkt-ink) px-2 py-1.5 text-xs font-medium text-(--mkt-paper) shadow-md group-focus-visible/tool:block sm:group-hover/tool:block"
        >
          {item.name}
        </span>
      </button>
    )
  }
  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div
          ref={root}
          className="grid min-w-0 gap-x-6 gap-y-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.2fr)] lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-12 lg:gap-y-0"
        >
          <SectionHeading
            titleId={titleId}
            title={title}
            description={description}
            className="mx-auto max-w-[28rem] text-center lg:col-start-1 lg:row-start-2 lg:mx-0 lg:pb-10 lg:text-start [&_.mkt-heading]:text-balance"
          />
          {tool && (
            <>
              <div
                role="group"
                aria-label="Connected tools"
                className={cn(
                  "relative isolate mx-auto w-full max-w-[36rem] self-center lg:col-start-2 lg:row-span-full",
                  ring ? "aspect-square" : "flex flex-wrap items-center justify-center gap-6 py-6"
                )}
              >
                {ring && (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,var(--mkt-line-strong)_0.8px,transparent_1px)] bg-size-[13px_13px] mask-[radial-gradient(circle,#000_15%,transparent_72%)]"
                    />
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 100 100"
                      className="absolute inset-0 size-full text-(--mkt-line-strong)"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth=".18"
                    >
                      <circle cx="50" cy="50" r="48" strokeDasharray="0.52 0.84" />
                      <circle cx="50" cy="50" r="38" />
                      <circle cx="50" cy="50" r="25" strokeDasharray="0.52 0.84" />
                      <circle
                        cx="50"
                        cy="50"
                        r="16"
                        fill="var(--mkt-accent-wash)"
                        stroke="none"
                        opacity=".65"
                      />
                      {points.map(({ x, y }, index) => {
                        const path = tools[index].side === "in" ? `M${x} ${y} L50 50` : `M50 50 L${x} ${y}`
                        const selected = active === index
                        return (
                          <g key={tools[index].name}>
                            <path
                              d={path}
                              stroke={selected ? "var(--mkt-accent)" : "currentColor"}
                              strokeWidth={selected ? ".4" : ".18"}
                            />
                            {selected &&
                              (running && !reduced ? (
                                <circle
                                  r=".72"
                                  fill="var(--mkt-accent)"
                                  stroke="var(--mkt-paper)"
                                  strokeWidth=".25"
                                >
                                  <animateMotion dur="2.6s" repeatCount="indefinite" path={path} />
                                </circle>
                              ) : (
                                <circle
                                  r=".72"
                                  cx={(x + 50) / 2}
                                  cy={(y + 50) / 2}
                                  fill="var(--mkt-accent)"
                                  stroke="var(--mkt-paper)"
                                  strokeWidth=".25"
                                />
                              ))}
                          </g>
                        )
                      })}
                    </svg>
                    <div
                      aria-hidden="true"
                      className="absolute left-1/2 top-1/2 grid size-[20%] -translate-1/2 place-items-center rounded-[27%] border border-[#1739ee] bg-linear-to-b from-[#467aff] via-[#2047ff] to-[#1436e1] text-white shadow-[inset_0_2px_5px_#ffffff80,inset_0_-3px_6px_#08106744,0_4px_8px_#183bff29,0_20px_30px_-10px_#1436e160]"
                    >
                      <span className="grid size-[51%] place-items-center">{product.mark}</span>
                    </div>
                  </>
                )}
                {tools.map(renderTool)}
              </div>

              <div className="mx-auto w-full max-w-[28rem] border-t border-(--mkt-line) pt-6 lg:col-start-1 lg:row-start-3 lg:mx-0">
                <div aria-live={running ? "off" : "polite"} id={captionId}>
                  <p className="m-0 flex flex-wrap items-center gap-2 text-lg leading-6 font-medium tracking-tight">
                    {tool.side === "in" ? tool.name : product.name}
                    <ArrowRight aria-hidden="true" className="size-4 text-(--mkt-accent-ink)" strokeWidth={2} />
                    <span className="sr-only">to</span>
                    {tool.side === "in" ? product.name : tool.name}
                  </p>
                  <div className="mt-2 grid">
                    {tools.map((item, index) => (
                      <p
                        key={item.name}
                        aria-hidden={active !== index}
                        className={cn("mkt-body [grid-area:1/1]", index === active ? "mkt-swap" : "invisible")}
                      >
                        {item.syncs}
                      </p>
                    ))}
                  </div>
                </div>
                {tools.length > 1 && (
                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon-lg"
                      aria-label="Previous integration"
                      className="rounded-full"
                      onClick={() => select(active - 1)}
                    >
                      <ArrowLeft strokeWidth={1.75} aria-hidden="true" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon-lg"
                      aria-label="Next integration"
                      className="rounded-full"
                      onClick={() => select(active + 1)}
                    >
                      <ArrowRight strokeWidth={1.75} aria-hidden="true" />
                    </Button>
                    <span aria-hidden="true" className="mkt-meta ms-2 tabular-nums">
                      {active + 1} / {tools.length}
                    </span>
                    {autoplay && (
                      <Button
                        variant="ghost"
                        size="icon-lg"
                        aria-label={running ? "Pause tour" : "Play tour"}
                        className="ms-auto rounded-full"
                        onClick={() => setPlaying(!running)}
                      >
                        {running ? <PauseFilled aria-hidden="true" /> : <PlayFilled aria-hidden="true" />}
                      </Button>
                    )}
                  </div>
                )}
                {hint && running && <p className="mkt-meta mt-3">{hint}</p>}
              </div>
            </>
          )}
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { HubTool, IntegrationsHubProps }
