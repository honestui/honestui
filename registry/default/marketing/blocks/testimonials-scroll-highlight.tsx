"use client"

import * as React from "react"

import { TextLink } from "@/registry/default/marketing/foundation/action-group"
import { Portrait } from "@/registry/default/marketing/foundation/person"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import type {
  MarketingLink,
  MarketingPerson,
} from "@/registry/default/marketing/foundation/types"

interface TestimonialsScrollHighlightProps {
  /** Read by screen readers only; the quote is the section's face. */
  title?: string
  /** Plain text, around fifty words. Each word darkens in turn. */
  quote?: string
  person?: MarketingPerson
  link?: MarketingLink | null
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

// The words ink in between these two points of the quote's pass through the
// window: 10% is just after it enters, 50% is when its middle meets the middle of the screen.
const FROM = 10
const TO = 50
// How many words fade at once, so the change reads as a wave and not a tick.
const SPREAD = 4

const INK_CSS = `
.mkt-ink-word{color:var(--mkt-ink)}
@media (prefers-reduced-motion:no-preference){
  [data-ink-mode="timeline"] .mkt-ink-word{
    animation:mkt-ink-word linear both;
    animation-timeline:--mkt-quote;
    animation-range:cover var(--from) cover var(--to);
  }
  [data-ink-mode="script"] .mkt-ink-word{
    --w:clamp(0,(var(--p,1) - var(--from-n)) / (var(--to-n) - var(--from-n)),1);
    color:color-mix(in oklab,var(--mkt-ink) calc(18% + var(--w) * 82%),transparent);
  }
}
@keyframes mkt-ink-word{
  from{color:color-mix(in oklab,var(--mkt-ink) 18%,transparent)}
  to{color:var(--mkt-ink)}
}`

/**
 * One long quote that darkens word by word as it scrolls into view, with the
 * speaker in the margin beside its last line. It is a
 * plain paragraph to screen readers, and fully dark with reduced motion.
 */
export function TestimonialsScrollHighlight({
  title = "What a client says",
  quote = "Visitors used to ask the front desk where everything was. Ferrow spent two weeks walking the building with our guards before drawing a single sign. Now the floors explain themselves, in three languages, and the desk gets asked about the exhibitions instead. That was the whole brief, and they met it.",
  person = {
    name: "Helena Sarmento",
    role: "Director",
    company: "Museu da Ribeira",
  },
  link = { label: "Read the project", href: "#ribeira" },
  id,
  className,
}: TestimonialsScrollHighlightProps) {
  const titleId = React.useId()
  const quoteRef = React.useRef<HTMLParagraphElement>(null)
  const words = React.useMemo(() => quote.split(/\s+/).filter(Boolean), [quote])

  React.useEffect(() => {
    // Server markup is fully dark; the effect starts once the page can run it.
    const node = quoteRef.current
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (CSS.supports("animation-timeline: view()")) {
      node.dataset.inkMode = "timeline"
      return
    }
    // Without scroll timelines, the same ranges are driven from script.
    node.dataset.inkMode = "script"
    let frame = 0
    const update = () => {
      frame = 0
      const box = node.getBoundingClientRect()
      const progress = ((innerHeight - box.top) / (innerHeight + box.height)) * 100
      node.style.setProperty("--p", String(progress))
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    let listening = false
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting && !listening) {
        listening = true
        window.addEventListener("scroll", schedule, { passive: true })
        window.addEventListener("resize", schedule)
        schedule()
      } else if (!entry?.isIntersecting && listening) {
        listening = false
        window.removeEventListener("scroll", schedule)
        window.removeEventListener("resize", schedule)
        update()
      }
    })
    observer.observe(node)
    update()
    return () => {
      observer.disconnect()
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      cancelAnimationFrame(frame)
    }
  }, [])

  const step = (TO - FROM) / (words.length + SPREAD)

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <style href="mkt-ink-word" precedence="default">
        {INK_CSS}
      </style>
      <MarketingContainer>
        <h2 id={titleId} className="sr-only">
          {title}
        </h2>
        <figure className="m-0 grid gap-x-(--mkt-column-gap) lg:grid-cols-12">
          <blockquote className="m-0 lg:col-span-9">
            <p className="sr-only">{quote}</p>
            <p
              ref={quoteRef}
              aria-hidden="true"
              data-ink-mode="static"
              className="m-0 -ms-[0.04em] text-[clamp(1.75rem,1.2rem+2.3vw,3.25rem)] leading-[1.16] tracking-[-0.034em] [font-weight:500] [text-wrap:pretty] [view-timeline-name:--mkt-quote]"
            >
              {words.map((word, index) => {
                const from = FROM + index * step
                const to = from + step * SPREAD
                return (
                  <React.Fragment key={index}>
                    <span
                      className="mkt-ink-word"
                      style={
                        {
                          "--from": `${from}%`,
                          "--to": `${to}%`,
                          "--from-n": from,
                          "--to-n": to,
                        } as React.CSSProperties
                      }
                    >
                      {word}
                    </span>{" "}
                  </React.Fragment>
                )
              })}
            </p>
          </blockquote>
          {/* The speaker sits in the margin, level with the quote's last line, where the eye ends. */}
          <figcaption className="mt-10 flex flex-wrap items-center justify-between gap-x-10 gap-y-6 border-t border-(--mkt-line) pt-6 lg:col-span-3 lg:mt-0 lg:flex-col lg:items-start lg:justify-end lg:gap-y-7 lg:self-end lg:border-t-0 lg:pt-0 lg:pb-[0.35em]">
            <div className="flex items-center gap-3.5 lg:flex-col lg:items-start lg:gap-4">
              <Portrait person={person} size="lg" />
              <div className="min-w-0">
                <p className="m-0 text-[1.0625rem] leading-6 tracking-[-0.012em] text-(--mkt-ink) [font-weight:500]">
                  {person.name}
                </p>
                <p className="mkt-meta">{[person.role, person.company].filter(Boolean).join(", ")}</p>
              </div>
            </div>
            {link && <TextLink link={link} />}
          </figcaption>
        </figure>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { TestimonialsScrollHighlightProps }
