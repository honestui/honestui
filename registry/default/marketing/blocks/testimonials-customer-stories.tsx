"use client"

import * as React from "react"

import { TextLink } from "@/registry/default/marketing/foundation/action-group"
import { LOGOS, PEOPLE } from "@/registry/default/marketing/foundation/example-brands"
import { LogoItem } from "@/registry/default/marketing/foundation/logo-group"
import { MediaFrame } from "@/registry/default/marketing/foundation/media-frame"
import { PersonAttribution } from "@/registry/default/marketing/foundation/person"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type {
  MarketingImage,
  MarketingLink,
  MarketingLogo,
  MarketingPerson,
} from "@/registry/default/marketing/foundation/types"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/default/ui/tabs"

interface CustomerStory {
  id: string
  logo: MarketingLogo
  quote: string
  person: MarketingPerson
  image: MarketingImage
  /** One measured result, with the period it covers. */
  outcome?: { value: string; label: string }
  link?: MarketingLink
}

interface TestimonialsCustomerStoriesProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Three to five. */
  stories?: CustomerStory[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_STORIES: CustomerStory[] = [
  {
    id: "kiln",
    logo: LOGOS.kiln,
    quote:
      "We used to find out a policy had changed when a customer told us. Now the people who answer the phone approve it first.",
    person: PEOPLE.hanne,
    image: {
      src: "/marketing/vessels.webp",
      alt: "Stoneware vases and bowls in white, teal and orange on pale plinths.",
    },
    outcome: { value: "9 days to 3", label: "Median time to sign-off, first six months" },
    link: { label: "Read the Kiln story", href: "#kiln" },
  },
  {
    id: "fathom",
    logo: LOGOS.fathom,
    quote:
      "An auditor asked for the history of one protocol. I exported it while we were still on the call.",
    person: PEOPLE.sol,
    image: {
      src: "/marketing/glass.webp",
      alt: "Panes of colored glass, a clear sphere and a beaker on a pale bench.",
    },
    outcome: { value: "41 protocols", label: "Moved from shared folders in one quarter" },
    link: { label: "Read the Fathom story", href: "#fathom" },
  },
  {
    id: "osprey",
    logo: LOGOS.osprey,
    quote:
      "The depots printed whatever was attached to the last email. Now there is one notice, and it says who approved it.",
    person: PEOPLE.dario,
    image: {
      src: "/marketing/courtyard.webp",
      alt: "A stone station building with a row of arches under a blue sky.",
      position: "85% 60%",
    },
    outcome: { value: "5 depots", label: "Working from the same notice since March" },
    link: { label: "Read the Osprey Rail story", href: "#osprey" },
  },
]

/** Numbers at display size; the words around them smaller and softer. */
function Figure({ value }: { value: string }) {
  return (
    <span className="block font-(family-name:--mkt-font-display) text-[clamp(2.5rem,1.9rem+2vw,3.5rem)] leading-none tracking-[-0.045em] text-(--mkt-ink) tabular-nums [font-weight:var(--mkt-weight-display)]">
      {value.split(/(\d[\d,.]*)/).map((part, index) =>
        /^\d/.test(part) ? (
          <span key={index}>{part}</span>
        ) : part ? (
          <span key={index} className="text-[0.42em] tracking-[-0.015em] text-(--mkt-ink-soft)">
            {part}
          </span>
        ) : null
      )}
    </span>
  )
}

/**
 * Logos choose the story. Every story keeps its place in the grid, so the
 * section has the height of the longest one and nothing below it moves.
 */
export function TestimonialsCustomerStories({
  title = "Ask the people who switched.",
  description,
  stories = DEFAULT_STORIES,
  id,
  className,
}: TestimonialsCustomerStoriesProps) {
  const titleId = React.useId()
  if (!stories.length) return null

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading titleId={titleId} title={title} description={description} />

        <Tabs defaultValue={stories[0]?.id} className="mt-(--mkt-head-gap)">
          <TabsList
            variant="plain"
            aria-label="Customer stories"
            className="justify-start gap-0! overflow-x-auto border-b border-(--mkt-line) [scrollbar-width:none]"
            indicatorClassName="bg-(--mkt-ink)!"
          >
            {stories.map((story) => (
              <TabsTab
                key={story.id}
                value={story.id}
                className="h-16 min-w-max flex-1! justify-start px-0 pe-3 last:pe-0 opacity-70 transition-opacity duration-200 ease-(--mkt-ease) hover:opacity-100 data-active:opacity-100 sm:pe-10 sm:h-18"
              >
                <LogoItem logo={{ ...story.logo, href: undefined }} className="max-[360px]:[zoom:0.72] min-[360px]:max-sm:[zoom:0.85] lg:[zoom:1.15]" />
              </TabsTab>
            ))}
          </TabsList>

          <div className="mt-7 grid lg:mt-10">
            {stories.map((story) => (
              <TabsPanel
                key={story.id}
                value={story.id}
                keepMounted
                className="[grid-area:1/1] [&[hidden]]:invisible [&[hidden]]:grid [&:not([hidden])]:mkt-swap grid gap-x-[clamp(2rem,1rem+4vw,5rem)] gap-y-8 lg:grid-cols-12"
              >
                <MediaFrame
                  image={story.image}
                  ratio="4 / 3"
                  ratioMobile="3 / 2"
                  className="lg:col-span-6"
                />
                <figure className="m-0 flex flex-col gap-8 lg:col-span-6 lg:justify-between lg:py-1">
                  <blockquote className="m-0">
                    <p className="mkt-quote -indent-[0.42em] [font-size:clamp(1.5rem,1.1rem+1.4vw,2.25rem)] leading-[1.18] text-(--mkt-ink) [hanging-punctuation:first] supports-[hanging-punctuation:first]:indent-0">
                      “{story.quote}”
                    </p>
                  </blockquote>
                  <figcaption>
                    <PersonAttribution person={story.person} />
                    {(story.outcome || story.link) && (
                      <div className="mt-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
                        {story.outcome && (
                          <p className="m-0">
                            <Figure value={story.outcome.value} />
                            <span className="mkt-meta mt-2 block">{story.outcome.label}</span>
                          </p>
                        )}
                        {story.link && <TextLink link={story.link} />}
                      </div>
                    )}
                  </figcaption>
                </figure>
              </TabsPanel>
            ))}
          </div>
        </Tabs>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { CustomerStory, TestimonialsCustomerStoriesProps }
