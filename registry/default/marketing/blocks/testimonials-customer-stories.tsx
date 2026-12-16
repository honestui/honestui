"use client"

import * as React from "react"

import { ArrowUpRight } from "honestui/icons"

import {
  Dialog,
  DialogDescription,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "@/registry/default/ui/dialog"
import { TextLink } from "@/registry/default/marketing/foundation/action-group"
import { LOGOS, PEOPLE } from "@/registry/default/marketing/foundation/example-brands"
import { LogoItem } from "@/registry/default/marketing/foundation/logo-group"
import { ThemedImage } from "@/registry/default/marketing/foundation/media-frame"
import { PersonAttribution } from "@/registry/default/marketing/foundation/person"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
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
  /** Open a short case study here or point to a full page with link. */
  article?: { title: string; paragraphs: string[] }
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
      src: "/marketing/dispatch.webp",
      alt: "A blue stoneware bowl in tissue paper under a card from Kiln.",
      position: "45% 40%",
    },
    outcome: { value: "6 days", label: "Saved per policy review in the first six months" },
    article: {
      title: "The people who take the calls get the last word.",
      paragraphs: [
        "Kiln’s holiday returns page said customers could send a gift back by 31 January. The phone team had a different deadline printed at their desks. Hanne Lindqvist discovered the gap when a caller read both dates aloud.",
        "Now a draft goes to Legal and Finance, then to a member of the phone team. On the first pass, a reviewer spotted another ambiguity. Did the parcel need to arrive by the 31st, or just be in the mail?",
        "The team added a postmark deadline before publishing. Over the next six months, median time from draft to sign-off fell from nine days to three.",
      ],
    },
  },
  {
    id: "fathom",
    logo: LOGOS.fathom,
    quote: "An auditor asked for the history of one protocol. I exported it while we were still on the call.",
    person: PEOPLE.sol,
    image: {
      src: "/marketing/fathom.webp",
      alt: "Light refracts through a cobalt block, an amber lens and a clear prism at Fathom Lab.",
    },
    outcome: { value: "41 protocols", label: "Moved out of shared folders in one quarter" },
    article: {
      title: "One protocol, from first draft to audit.",
      paragraphs: [
        "Sol Martínez keeps the quality records at an optical glass lab. Every time a measurement protocol changed, Sol filed a new PDF alongside email approvals. Reconstructing the order of events meant reading through each reply.",
        "The team started with one protocol for inspecting a finished lens. They recorded each revision in Recto and asked the technicians who used the procedure to review the changes.",
        "By the end of the quarter all 41 protocols were in the library. When the next audit came around, Sol could send a record of the exact version in use on the day in question.",
      ],
    },
  },
  {
    id: "osprey",
    logo: LOGOS.osprey,
    quote:
      "The depots printed whatever was attached to the last email. Now there is one notice, and it says who approved it.",
    person: PEOPLE.dario,
    image: {
      src: "/marketing/osprey.webp",
      alt: "A red passenger train curves through dense evergreen forest.",
      position: "48% 58%",
    },
    outcome: { value: "5 depots", label: "Working from the same notice since March" },
    article: {
      title: "One notice for the whole line.",
      paragraphs: [
        "A weekend timetable change meant a new poster for each depot. A manager would circulate the PDF, catch a mistake and send a correction. Both attachments would reach the morning shift.",
        "Dario Bellini replaced the attachments with a permanent link. Station managers can see the date and the name of the person who cleared a notice for printing. A draft stays private until the final reviewer approves it.",
        "All five depots use the link. At the next timetable change the night shift could print the current notice without waiting for a reply from head office.",
      ],
    },
  },
]

function StoryAction({ story }: { story: CustomerStory }) {
  if (story.link) return <TextLink link={story.link} />
  if (!story.article) return null
  return (
    <Dialog>
      <DialogTrigger
        render={
          <button
            type="button"
            className="mkt-link group/story inline-flex min-h-11 cursor-pointer items-center gap-2 text-[0.9375rem] font-medium"
          />
        }
      >
        Read the {story.logo.name} story
        <ArrowUpRight
          aria-hidden="true"
          className="size-4 motion-safe:transition-transform motion-safe:group-hover/story:translate-x-0.5 motion-safe:group-hover/story:-translate-y-0.5"
        />
      </DialogTrigger>
      <DialogPopup className="w-[39rem] max-w-[calc(100vw-24px)] rounded-[22px]">
        <article className="p-5 sm:p-9">
          <LogoItem logo={{ ...story.logo, href: undefined }} />
          <DialogTitle className="mt-7 text-[clamp(1.5rem,1.15rem+1.75vw,2.25rem)] leading-[1.08] tracking-[-0.035em] text-balance">
            {story.article.title}
          </DialogTitle>
          <DialogDescription className="sr-only">Customer story from {story.person.name}</DialogDescription>
          <div className="relative my-6 aspect-[5/2] overflow-hidden rounded-xl">
            <ThemedImage image={story.image} />
          </div>
          <div className="space-y-4 text-base leading-relaxed text-pretty">
            {story.article.paragraphs.map((text, index) => (
              <p key={index}>{text}</p>
            ))}
          </div>
          <PersonAttribution person={story.person} className="mt-6 border-t border-(--mkt-line) pt-6" />
        </article>
      </DialogPopup>
    </Dialog>
  )
}

/** The tallest story sets the height. Switching customers leaves the rest of the page in place. */
export function TestimonialsCustomerStories({
  title = "In good company.",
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
        <Tabs defaultValue={stories[0].id} className="gap-6 sm:gap-9">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading titleId={titleId} title={title} description={description} />
            <TabsList
              variant="plain"
              activateOnFocus
              aria-label="Customer stories"
              className="w-full justify-start gap-0! overflow-hidden border-b border-(--mkt-line) lg:max-w-[33rem]"
              indicatorClassName="bg-(--mkt-ink)! data-[orientation=horizontal]:h-0.5!"
            >
              {stories.map((story) => (
                <TabsTab
                  key={story.id}
                  value={story.id}
                  aria-label={story.logo.name}
                  className="h-auto min-h-12 min-w-0 flex-1! px-1 py-2 whitespace-normal text-(--mkt-ink)! opacity-70 transition-opacity hover:opacity-100 data-active:opacity-100 sm:min-h-16"
                >
                  <span className="text-[14px] leading-4 font-medium [overflow-wrap:anywhere] min-[500px]:hidden">
                    {story.logo.name}
                  </span>
                  <LogoItem
                    logo={{ ...story.logo, href: undefined }}
                    className="hidden min-[500px]:inline-flex max-sm:[zoom:0.9] lg:[zoom:1.12]"
                  />
                </TabsTab>
              ))}
            </TabsList>
          </div>

          <div className="grid">
            {stories.map((story) => (
              <TabsPanel
                key={story.id}
                value={story.id}
                keepMounted
                className="grid min-w-0 grid-cols-1 gap-y-6 rounded-[24px] bg-(--mkt-wash) p-2 [grid-area:1/1] md:grid-cols-[.94fr_1.06fr] md:p-3 [&[hidden]]:invisible [&[hidden]]:grid [&:not([hidden])]:mkt-swap"
              >
                <div className="relative isolate flex min-h-56 overflow-hidden rounded-[17px] bg-stone-900 sm:min-h-80 md:min-h-[26rem] lg:min-h-[31rem]">
                  <ThemedImage image={story.image} className="-z-1" />
                  {story.outcome && (
                    <div className="mt-auto w-full bg-linear-to-t from-black/85 via-black/50 to-transparent px-5 pt-20 pb-5 text-white sm:px-8 sm:pb-8 lg:px-10 lg:pb-10">
                      <span className="block text-[clamp(2rem,1.4rem+2.25vw,3.625rem)] leading-none font-medium tracking-[-0.04em]">
                        {story.outcome.value}
                      </span>
                      <span className="mt-2 block max-w-sm text-sm leading-snug text-pretty sm:text-base">
                        {story.outcome.label}
                      </span>
                    </div>
                  )}
                </div>
                <figure className="m-0 flex min-w-0 flex-col justify-center px-3 pb-4 sm:px-7 sm:pb-6 md:p-8 lg:p-[clamp(2.5rem,5vw,4.5rem)]">
                  <blockquote className="m-0">
                    <p className="mkt-quote text-[clamp(1.375rem,0.95rem+1.4vw,2rem)] leading-[1.22] text-pretty text-(--mkt-ink)">
                      “{story.quote}”
                    </p>
                  </blockquote>
                  <figcaption className="mt-7 sm:mt-9">
                    <PersonAttribution person={story.person} />
                    {(story.link || story.article) && (
                      <div className="mt-5 border-t border-(--mkt-line) pt-3 sm:mt-9 sm:pt-5">
                        <StoryAction story={story} />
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
