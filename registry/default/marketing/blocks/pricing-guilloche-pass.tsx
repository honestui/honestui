"use client"

import * as React from "react"
import { Check, Download, ArrowUpRight } from "honestui/icons"
import { Guilloche } from "honestui/shaders"
import { useReducedMotion } from "motion/react"

import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import { ThemedImage } from "@/registry/default/marketing/foundation/media-frame"
import { Button } from "@/registry/default/ui/button"
import { Dialog, DialogPopup, DialogTitle, DialogTrigger } from "@/registry/default/ui/dialog"
import type { MarketingAction, MarketingImage } from "@/registry/default/marketing/foundation/types"

interface PassDetails {
  /** The short name printed on the pass. */
  wordmark?: string
  /** What the pass grants, under the wordmark. */
  kind?: string
  /** Shown on the name line. Leave empty for a blank line to sign. */
  memberName?: string
  number?: string
  validUntil?: string
}

interface JournalIssue {
  label: string
  date: string
  image?: MarketingImage
  sample?: { title: string; text: string }
}

interface PricingGuillochePassProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** The price as it should read, with its currency. */
  price?: string
  /** What the price covers, such as "a year". */
  period?: string
  includes?: string[]
  /** Link to your checkout. Omit for a local, downloadable preview. */
  actions?: MarketingAction[]
  /** Billing and cancellation terms, in a sentence or two. */
  note?: React.ReactNode
  pass?: PassDetails
  /**
   * The issues a new member receives, set in a row under the pass. The first
   * is marked as the one that arrives first. Pass an empty list to hide it.
   */
  issues?: JournalIssue[]
  /** Shows a field that prints the visitor's name on the pass as they type. */
  personalize?: boolean
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_INCLUDES = [
  "Four printed issues a year, posted from Porto",
  "The full archive of past issues, online",
  "Process files and sketches from each project",
  "An invitation to the yearly open studio",
]

const DEFAULT_ISSUES: JournalIssue[] = [
  {
    label: "Issue 21",
    date: "March",
    image: { src: "/marketing/museum.webp", alt: "A red doorway on the museum plaza.", position: "58% 50%" },
    sample: {
      title: "Finding the red door",
      text: "For two weeks we walked beside the guards at the Museu da Ribeira. Every route began with the same instruction, given in three languages. Start at the red door. So we put a small red rectangle at the entrance on every floor plan. By the third test, visitors were pointing to it before we had finished asking where they were.",
    },
  },
  {
    label: "Issue 22",
    date: "June",
    image: { src: "/marketing/casa.webp", alt: "The red guide and key for Casa da Vila." },
    sample: {
      title: "The last fold",
      text: "A guest at Casa da Vila folded our first map in half, then in half again. The only part left showing was a corner of the old town wall. We took the map back to the studio and moved the name of the house into that corner. Under it we printed the night porter’s number.",
    },
  },
  {
    label: "Issue 23",
    date: "September",
    image: { src: "/marketing/hotel.webp", alt: "Hotel Pátio beside the water at dusk.", position: "60% 50%" },
    sample: {
      title: "The color after sunset",
      text: "In the afternoon the house looked pale against the pines. By seven the glass held a reflection of the entire hillside. We laid the paper samples out again, this time in the yellow pool of the reading lamp. The green sheet we had almost discarded looked exactly like the view through the glass.",
    },
  },
  {
    label: "Issue 24",
    date: "December",
    image: { src: "/marketing/arcade.webp", alt: "The stone arches at Leça." },
    sample: {
      title: "Leaving the stone alone",
      text: "The walls at Leça had survived six centuries without a fixing hole. We gave each sign a heavy foot and drew the letters twice, once for the face in shade and once for the side that gets the afternoon sun. At closing time two people can lift the signs away.",
    },
  },
]

const DEFAULT_PASS: PassDetails = {
  wordmark: "Ferrow",
  kind: "Field Notes",
  memberName: "Your name here",
  number: "No. 0418",
  validUntil: "Valid 2027",
}

/** The lettering and the engraved foil share one SVG for display and download. */
function Pass({ pass, artwork }: { pass: PassDetails; artwork: React.RefObject<SVGSVGElement | null> }) {
  const reduce = useReducedMotion() ?? false
  const gradient = React.useId().replace(/[^a-z0-9]/gi, "")
  const caption = [pass.wordmark, pass.kind, pass.memberName, pass.number, pass.validUntil]
    .filter(Boolean)
    .join(", ")
  const member = pass.memberName ?? ""
  const memberText = React.useRef<SVGTextElement>(null)
  React.useLayoutEffect(() => {
    const label = memberText.current
    if (!label) return
    label.removeAttribute("textLength")
    if (label.getComputedTextLength() > 485) label.setAttribute("textLength", "485")
  }, [member])
  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || event.pointerType !== "mouse") return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    event.currentTarget.style.setProperty("--tilt", `rotateX(${-y * 8}deg) rotateY(${x * 8}deg)`)
  }
  return (
    <div className="order-3 [perspective:1400px]">
      <div
        onPointerMove={move}
        onPointerLeave={(event) => event.currentTarget.style.removeProperty("--tilt")}
        className="relative isolate aspect-[1.6] w-full overflow-hidden rounded-[4%/6.4%] bg-[#11295e] shadow-[0_26px_35px_-16px_#0e20394a,0_6px_12px_-6px_#080b273d] motion-safe:[transform:var(--tilt,none)] motion-safe:transition-transform motion-safe:duration-200"
      >
        <svg
          ref={artwork}
          viewBox="0 0 800 500"
          role="img"
          aria-label={caption}
          className="block size-full"
          fill="#fff7dc"
          fontFamily="Helvetica,Arial,sans-serif"
        >
          <defs>
            <linearGradient id={gradient} x1="0%" y1="10%" x2="96%" y2="96%">
              <stop stopColor="#122759" />
              <stop offset=".58" stopColor="#1648a8" />
              <stop offset="1" stopColor="#081d46" />
            </linearGradient>
          </defs>
          <rect width="800" height="500" rx="32" fill={`url(#${gradient})`} />
          <rect
            x="17"
            y="17"
            width="766"
            height="466"
            rx="20"
            fill="none"
            stroke="#ecd298"
            strokeOpacity=".78"
          />
          <g transform="translate(586 235) scale(0.88)" fill="none" stroke="#f6dc9c" strokeWidth="1.3">
            {Array.from({ length: 48 }, (_, index) => (
              <ellipse key={index} rx="144" ry="69" transform={`rotate(${index * 3.75})`} opacity=".68" />
            ))}
            {Array.from({ length: 28 }, (_, index) => (
              <ellipse
                key={index}
                cy="-62"
                rx="44"
                ry="99"
                transform={`rotate(${(index * 360) / 28})`}
                opacity=".8"
              />
            ))}
            <circle r="166" />
            <circle r="171" strokeDasharray="2 5" />
            <path d="M0-48C2-12 9-3 48 0 9 3 3 11 0 48-3 11-9 3-48 0-9-3-2-12 0-48Z" fill="#fff0bc" />
          </g>
          <text x="48" y="81" fontSize="36" letterSpacing="-1.7" fontWeight="bold">
            {pass.wordmark}
          </text>
          <text x="750" y="70" textAnchor="end" fontSize="20" letterSpacing="2">
            {pass.number}
          </text>
          <text
            x="45"
            y="238"
            fontFamily="Georgia,serif"
            fontSize={Math.min(77, 700 / Math.max(1, pass.kind?.length ?? 0))}
            letterSpacing="-3"
          >
            {pass.kind}
          </text>
          <text x="50" y="288" fontSize="17" letterSpacing="4" fill="#f4d795">
            MEMBER PREVIEW
          </text>
          <line x1="50" x2="750" y1="407" y2="407" stroke="#f4d795" opacity=".6" />
          <text
            ref={memberText}
            lengthAdjust="spacingAndGlyphs"
            x="50"
            y="451"
            fontSize={Math.min(30, 760 / Math.max(1, member.length))}
            letterSpacing="-.6"
          >
            {member}
          </text>
          <text x="750" y="450" textAnchor="end" fontSize="21">
            {pass.validUntil}
          </text>
        </svg>
        <div
          aria-hidden="true"
          className="absolute inset-y-0 end-[-3%] w-[60%] [mask-image:radial-gradient(circle_at_center,#000_28%,transparent_75%)]"
        >
          <Guilloche
            variant="rosette"
            color="#ffe0a6"
            rings={3}
            petals={12}
            lines={6}
            amplitude={0.6}
            opacity={0.5}
            speed={0}
            interactive={!reduce}
            className="size-full"
          />
        </div>
      </div>
    </div>
  )
}

function Issue({ issue }: { issue: JournalIssue }) {
  const cover = (
    <>
      {issue.image && (
        <span className="relative block aspect-[4/5] w-full max-w-24 overflow-hidden rounded-e-[4px] rounded-s-xs bg-(--mkt-wash) shadow-[0_3px_6px_#1514121a] motion-safe:transition-transform motion-safe:group-hover/issue:-translate-y-1">
          <ThemedImage image={issue.image} />
          <span
            aria-hidden="true"
            className="absolute inset-y-0 start-0 w-[9%] bg-linear-to-r from-black/40 via-white/15 to-black/10"
          />
        </span>
      )}
      <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium">
        {issue.label}
        {issue.sample && <ArrowUpRight aria-hidden="true" className="hidden size-3.5 sm:inline" />}
      </span>
      <span className="mkt-meta block">{issue.date}</span>
    </>
  )
  if (!issue.sample) return cover
  return (
    <Dialog>
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label={`Read a sample of ${issue.label}, ${issue.date}`}
            className="group/issue flex w-full cursor-pointer flex-col items-start rounded-sm text-start focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-4"
          />
        }
      >
        {cover}
      </DialogTrigger>
      <DialogPopup className="w-[38rem] max-w-[calc(100vw-24px)] rounded-[18px]">
        <article className="p-5 sm:p-9">
          <p className="mkt-meta mb-5 pe-9">
            {issue.label} · {issue.date}
          </p>
          {issue.image && (
            <div className="relative mb-6 aspect-[1.9] overflow-hidden rounded-md">
              <ThemedImage image={issue.image} />
            </div>
          )}
          <DialogTitle className="text-[2rem] leading-[1.08] tracking-[-0.035em] text-balance">
            {issue.sample.title}
          </DialogTitle>
          <p className="mkt-serif mt-5 text-xl leading-relaxed text-pretty">{issue.sample.text}</p>
        </article>
      </DialogPopup>
    </Dialog>
  )
}

/** A live, locally personalized preview of a printed membership. */
export function PricingGuillochePass({
  title = "A year of Field Notes.",
  description = "Four essays from the Ferrow studio on the places we visit, the signs we make and the people who use them.",
  price = "€48",
  period = "a year",
  includes = DEFAULT_INCLUDES,
  actions,
  note = "Annual membership. Cancel before the next renewal to stop future deliveries.",
  pass = DEFAULT_PASS,
  issues = DEFAULT_ISSUES,
  personalize = true,
  id,
  className,
}: PricingGuillochePassProps) {
  const titleId = React.useId()
  const nameId = React.useId()
  const [name, setName] = React.useState("")
  const artwork = React.useRef<SVGSVGElement>(null)
  const member = name.trim()

  const save = () => {
    if (!artwork.current) return
    const svg = artwork.current.cloneNode(true) as SVGSVGElement
    svg.setAttribute("width", "1600")
    svg.setAttribute("height", "1000")
    svg.removeAttribute("class")
    const xml = new XMLSerializer().serializeToString(svg)
    const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = url
    link.download = "membership-preview.svg"
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer className="grid grid-cols-1 items-center gap-y-8 lg:grid-cols-[1.16fr_1fr] lg:gap-x-20">
        <div className="order-1 min-w-0 lg:col-start-2">
          <MarketingHeading
            id={titleId}
            className="max-w-[14ch] text-[clamp(2.75rem,2rem+2.65vw,4.25rem)] leading-[1.04] tracking-[-0.033em]"
          >
            {title}
          </MarketingHeading>
          {description && <p className="mkt-lead mt-5 max-w-[30rem]">{description}</p>}
        </div>
        <div className="contents lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:block">
          <Pass pass={member && personalize ? { ...pass, memberName: member } : pass} artwork={artwork} />
          {issues.length > 0 && (
            <ol
              aria-label="Issues this year"
              className="order-5 m-0 grid list-none grid-cols-2 gap-4 p-0 min-[370px]:grid-cols-4 sm:gap-6 sm:ps-1 lg:mt-14"
            >
              {issues.map((issue) => (
                <li key={issue.label} className="min-w-0">
                  <Issue issue={issue} />
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="order-2 min-w-0 lg:col-start-2">
          <p className="m-0 flex items-baseline gap-2.5">
            <span className="text-[clamp(2.75rem,2.25rem+1.9vw,3.75rem)] leading-none font-medium tracking-[-0.045em]">
              {price}
            </span>
            <span className="text-base text-(--mkt-ink-soft)">{period}</span>
          </p>
          <ul className="m-0 mt-6 grid list-none gap-3 p-0">
            {includes.map((item) => (
              <li key={item} className="flex gap-3 text-base leading-6">
                <Check
                  aria-hidden="true"
                  className="mt-1 size-4 shrink-0 text-(--mkt-accent-ink)"
                  strokeWidth={2}
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="order-4 min-w-0 lg:col-start-2">
          {personalize && (
            <div className="lg:border-t lg:border-(--mkt-line) lg:pt-6">
              <label htmlFor={nameId} className="block text-sm font-medium">
                Name on the pass
              </label>
              <input
                id={nameId}
                type="text"
                autoComplete="name"
                maxLength={32}
                value={name}
                onChange={(event) => setName(event.currentTarget.value)}
                placeholder="As it should be printed"
                className="mt-2 h-12 w-full rounded-xl border border-(--mkt-line-strong) bg-(--mkt-frame) px-3.5 text-base focus-visible:[outline:var(--hui-focus-ring)]"
              />
            </div>
          )}
          {actions ? (
            <ActionGroup actions={actions} className="mt-5" />
          ) : (
            <Button size="lg" className="mt-4 min-h-12 w-full" onClick={save}>
              <Download aria-hidden="true" /> Save pass preview
            </Button>
          )}
          {note && <p className="mkt-meta mt-4 max-w-[30rem]">{note}</p>}
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { PassDetails, JournalIssue, PricingGuillochePassProps }
