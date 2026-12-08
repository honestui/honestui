"use client"

import * as React from "react"
import { Check as CheckIcon } from "honestui/icons"
import { Guilloche } from "honestui/shaders"
import { useReducedMotion } from "motion/react"

import { ActionGroup } from "@/registry/default/marketing/foundation/action-group"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingAction } from "@/registry/default/marketing/foundation/types"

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

interface PricingGuillochePassProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** The price as it should read, with its currency. */
  price?: string
  /** What the price covers, such as "a year". */
  period?: string
  includes?: string[]
  actions?: MarketingAction[]
  /** Billing and cancellation terms, in a sentence or two. */
  note?: React.ReactNode
  pass?: PassDetails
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

const DEFAULT_PASS: PassDetails = {
  wordmark: "Ferrow",
  kind: "Field Notes",
  memberName: "Your name here",
  number: "No. 0418",
  validUntil: "Valid 2027",
}

const MAX_TILT = 7

/** The pass. The engraving twists under the pointer and the card leans toward it. */
function Pass({ pass }: { pass: PassDetails }) {
  const reduce = useReducedMotion() ?? false
  const [tilt, setTilt] = React.useState({ x: 0, y: 0 })

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || event.pointerType !== "mouse") return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    setTilt({ x: -y * MAX_TILT, y: x * MAX_TILT })
  }

  return (
    <div className="[perspective:1400px]">
      <div
        onPointerMove={onPointerMove}
        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
        className="relative aspect-[3/2] w-full overflow-hidden rounded-(--mkt-radius-panel) bg-(--mkt-frame) shadow-(--mkt-frame-shadow) transition-transform duration-500 ease-(--mkt-ease) [transform-style:preserve-3d] motion-reduce:transition-none"
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      >
        <div aria-hidden="true" className="absolute inset-0 text-(--mkt-accent-ink)">
          <Guilloche
            variant="band"
            rings={4}
            lines={7}
            petals={3}
            amplitude={1.9}
            scale={1.35}
            opacity={0.32}
            lineWidth={1}
            speed={0.35}
            interactive
            className="size-full"
          />
        </div>

        <div className="relative flex h-full flex-col justify-between p-[6%] text-(--mkt-ink)">
          <div className="flex items-start justify-between gap-6">
            <p className="m-0 flex items-baseline gap-2 leading-none">
              <span className="text-[clamp(1.125rem,0.9rem+1vw,1.625rem)] tracking-[-0.05em] [font-weight:600]">
                {pass.wordmark}
              </span>
              <span className="text-[clamp(0.875rem,0.8rem+0.4vw,1.0625rem)] tracking-[-0.02em] text-(--mkt-ink-soft) [font-weight:500]">
                {pass.kind}
              </span>
            </p>
            <p className="m-0 text-[0.875rem] leading-none tracking-[-0.004em] text-(--mkt-ink-soft) tabular-nums [font-weight:500]">
              {pass.number}
            </p>
          </div>

          <div className="flex items-end justify-between gap-6">
            <div className="min-w-0 flex-1">
              <p className="m-0 truncate border-b-[0.5px] border-(--mkt-ink-soft) pb-1.5 text-[clamp(1rem,0.9rem+0.5vw,1.25rem)] leading-tight tracking-[-0.02em] [font-weight:500]">
                {pass.memberName || " "}
              </p>
              <p className="mkt-meta mt-1.5 leading-none">Member</p>
            </div>
            <p className="m-0 text-[0.875rem] leading-none tracking-[-0.004em] whitespace-nowrap tabular-nums [font-weight:500]">
              {pass.validUntil}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * One membership, shown as the pass it buys. The engraved pattern answers the
 * pointer and the card tilts a few degrees; with reduced motion it lies flat.
 */
export function PricingGuillochePass({
  title = "One membership. Four issues a year.",
  description = "Field Notes is Ferrow’s quarterly journal: the signs, identities and buildings we worked on, and how they were made.",
  price = "€48",
  period = "a year",
  includes = DEFAULT_INCLUDES,
  actions = [
    { label: "Become a member", href: "#join" },
    { label: "Read a sample issue", href: "#sample" },
  ],
  note = "Billed once a year. Cancel before your renewal date and you won’t be charged again; the issues you’ve received are yours to keep.",
  pass = DEFAULT_PASS,
  id,
  className,
}: PricingGuillochePassProps) {
  const titleId = React.useId()

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="grid grid-cols-1 items-center gap-x-(--mkt-column-gap) gap-y-14 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <Pass pass={pass} />
          </div>

          <div className="min-w-0 lg:col-span-5 lg:ps-4">
            <MarketingHeading id={titleId} className="max-w-[16ch]">
              {title}
            </MarketingHeading>
            {description && <p className="mkt-lead mt-5 max-w-[30rem]">{description}</p>}

            <p className="m-0 mt-9 flex items-baseline gap-2">
              <span className="text-[3rem] leading-[3.25rem] tracking-[-0.05em] text-(--mkt-ink) tabular-nums [font-weight:500]">
                {price}
              </span>
              <span className="mkt-meta">{period}</span>
            </p>

            <ul className="m-0 mt-7 list-none border-t-[0.5px] border-(--mkt-line-strong) p-0">
              {includes.map((item) => (
                <li
                  key={item}
                  className="flex gap-3 border-b-[0.5px] border-(--mkt-line) py-3 text-[0.9375rem] leading-6 tracking-[-0.008em] text-(--mkt-ink)"
                >
                  <CheckIcon
                    aria-hidden="true"
                    className="mt-1 size-4 shrink-0 text-(--mkt-ink-soft)"
                  />
                  {item}
                </li>
              ))}
            </ul>

            <ActionGroup actions={actions} className="mt-8" />
            {note && <p className="mkt-meta mt-5 max-w-[30rem]">{note}</p>}
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { PassDetails, PricingGuillochePassProps }
