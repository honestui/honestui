"use client"

import * as React from "react"

import { TextLink } from "@/registry/default/marketing/foundation/action-group"
import { ThemedImage } from "@/registry/default/marketing/foundation/media-frame"
import { STUDIO_PROJECTS, useProjectViewer } from "@/registry/default/marketing/foundation/studio-projects"
import { PersonAttribution } from "@/registry/default/marketing/foundation/person"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import type {
  MarketingLink,
  MarketingImage,
  MarketingPerson,
} from "@/registry/default/marketing/foundation/types"

interface TestimonialsScrollHighlightProps {
  /** Read by screen readers only; the quote is the section's face. */
  title?: string
  /** Plain text, around fifty words. Each word darkens in turn. */
  quote?: string
  person?: MarketingPerson
  image?: MarketingImage | null
  link?: MarketingLink | null
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

// The words ink in between these two points of the quote's pass through the
// window: start shortly after it enters and finish before it reaches the center.
const FROM = 5
const TO = 47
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
    color:color-mix(in oklab,var(--mkt-ink) calc(var(--w) * 100%),var(--mkt-ink-soft));
  }
}
@keyframes mkt-ink-word{
  from{color:var(--mkt-ink-soft)}
  to{color:var(--mkt-ink)}
}`

/**
 * One long quote that darkens word by word as it scrolls into view, with the
 * speaker in the margin beside its last line. It is a
 * plain paragraph to screen readers, and fully dark with reduced motion.
 */
export function TestimonialsScrollHighlight({
  title = "What a client says",
  quote = "Before they drew a single sign, Ferrow spent two weeks walking the building with our guards. Now the floors explain themselves in three languages. People come to the front desk to ask about the art.",
  person = {
    name: "Helena Sarmento",
    role: "Director",
    company: "Museu da Ribeira",
  },
  image = STUDIO_PROJECTS[0].image,
  link = image ? { label: "View photograph", href: image.src } : null,
  id,
  className,
}: TestimonialsScrollHighlightProps) {
  const titleId = React.useId()
  const { open, viewer } = useProjectViewer([
    { name: person.company ?? person.name, image: image ?? undefined },
  ])
  const quoteRef = React.useRef<HTMLParagraphElement>(null)
  const words = React.useMemo(() => `“${quote.trim()}”`.split(/\s+/), [quote])

  React.useEffect(() => {
    // Server markup is fully dark; the effect starts once the page can run it.
    const node = quoteRef.current
    if (!node) return
    if (CSS.supports("animation-timeline: view()")) {
      node.dataset.inkMode = "timeline"
      return
    }
    // Without scroll timelines, the same ranges are driven from script.
    node.dataset.inkMode = "script"
    let frame = 0
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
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
    motion.addEventListener("change", schedule)
    update()
    return () => {
      observer.disconnect()
      motion.removeEventListener("change", schedule)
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
        <figure className="m-0 grid items-center gap-x-[clamp(2rem,1rem+4vw,5rem)] gap-y-7 border-y border-(--mkt-line) py-6 sm:py-10 lg:grid-cols-12">
          {image && (
            <div className="relative isolate aspect-[1.9] overflow-hidden rounded-[4px] bg-(--mkt-wash) sm:aspect-[2.3] lg:col-span-4 lg:aspect-auto lg:h-full lg:min-h-96">
              <ThemedImage image={image} />
            </div>
          )}
          <blockquote className={image ? "m-0 lg:col-span-8 lg:py-8" : "m-0 lg:col-span-12"}>
            <p className="sr-only">{quote}</p>
            <p
              ref={quoteRef}
              aria-hidden="true"
              data-ink-mode="static"
              className="m-0 font-medium -ms-[0.025em] text-[clamp(1.75rem,1.14rem+2.04vw,3rem)] leading-[1.19] tracking-[-0.024em] text-pretty [view-timeline-name:--mkt-quote]"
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
          <figcaption className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-(--mkt-line) pt-6 lg:col-span-12">
            <PersonAttribution person={person} />
            {link && <TextLink link={link} onClick={(event) => open(event, 0, link.href)} />}
          </figcaption>
        </figure>
        {viewer}
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { TestimonialsScrollHighlightProps }
