"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Portrait } from "@/registry/default/marketing/foundation/person"
import { QuestionList } from "@/registry/default/marketing/foundation/question-list"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type {
  MarketingLink,
  MarketingPerson,
  MarketingQuestion,
} from "@/registry/default/marketing/foundation/types"
import { Button } from "@/registry/default/ui/button"

interface FaqTopic {
  /** A word or two, such as "Billing". */
  label: string
  questions: MarketingQuestion[]
  /** The person who answers this topic, named above the list. */
  person?: MarketingPerson
  /** Where to ask them. */
  link?: MarketingLink
  /** When they usually reply, such as "Usually replies within two hours". */
  replies?: string
}

interface FaqCenteredProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Five to eight. Used when there are no topics. */
  questions?: MarketingQuestion[]
  /**
   * Questions grouped by subject. A switch above the list shows one topic at
   * a time, and the person who answers it.
   */
  topics?: FaqTopic[]
  /** The question to open at first. */
  defaultOpen?: number
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_TOPICS: FaqTopic[] = [
  {
    label: "Reviewers",
    person: { name: "Lena Hoff", role: "Onboarding" },
    link: { label: "Ask Lena", href: "#contact" },
    replies: "Usually replies within two hours, on weekdays",
    questions: [
      {
        question: "Do reviewers need an account?",
        answer: (
          <p>
            No. Someone you invite can read, comment and approve from a link in their email. They
            only need an account to write.
          </p>
        ),
      },
      {
        question: "Can someone approve on behalf of a colleague who is away?",
        answer: (
          <p>
            Yes. A reviewer can name a stand-in for the dates they are out. The record shows who
            approved, and for whom.
          </p>
        ),
      },
      {
        question: "Do reviewers outside our company count as seats?",
        answer: <p>Never. Clients, lawyers and suppliers review for free, on every plan.</p>,
      },
    ],
  },
  {
    label: "Versions",
    person: { name: "Marcus Bell", role: "Product" },
    link: { label: "Ask Marcus", href: "#contact" },
    replies: "Usually replies the same day",
    questions: [
      {
        question: "What happens if a document changes after approval?",
        answer: (
          <p>
            The approved version stays published. Any edit starts a new version, and everyone who
            approved the last one is asked again. They see only what changed.
          </p>
        ),
      },
      {
        question: "Can we bring our existing documents?",
        answer: (
          <p>
            Yes. Import Word files, Google Docs or a folder of PDFs. Word and Google files keep
            their comments and tracked changes.
          </p>
        ),
      },
    ],
  },
  {
    label: "Data",
    person: { name: "Yuki Arai", role: "Security" },
    link: { label: "Ask Yuki", href: "#contact" },
    replies: "Usually replies within one working day",
    questions: [
      {
        question: "Where is our data kept?",
        answer: (
          <p>
            In Frankfurt by default, or in Virginia if you choose the US when you sign up. Backups
            stay in the same region.
          </p>
        ),
      },
      {
        question: "Can we leave with everything?",
        answer: (
          <p>
            Yes. Export every version as Word and PDF, with the approval record as a spreadsheet.
            The export stays available for 60 days after you cancel.
          </p>
        ),
      },
      {
        question: "Who at Recto can read our documents?",
        answer: (
          <p>
            No one, unless you open a support request and grant access to one document. That
            access ends when the request closes.
          </p>
        ),
      },
    ],
  },
  {
    label: "Billing",
    person: { name: "Lena Hoff", role: "Onboarding" },
    link: { label: "Ask Lena", href: "#contact" },
    replies: "Usually replies within two hours, on weekdays",
    questions: [
      {
        question: "How does billing work for people who join mid-month?",
        answer: (
          <p>
            You pay for the days they can write. On yearly billing, we add the rest of the year to
            your next invoice and never charge for a seat you removed.
          </p>
        ),
      },
      {
        question: "Can we pay by invoice?",
        answer: <p>Yes, on yearly plans from ten seats. Invoices are due in 30 days.</p>,
      },
    ],
  },
]

/** Tinted grounds for faces with no photo, one per person in turn. */
const FACE_TONES = [
  "bg-[color-mix(in_oklch,var(--hui-viz-sky-6)_55%,var(--mkt-frame))] text-[color-mix(in_oklch,var(--hui-viz-sky-11)_62%,var(--mkt-ink))]",
  "bg-[color-mix(in_oklch,var(--hui-viz-gold-6)_55%,var(--mkt-frame))] text-[color-mix(in_oklch,var(--hui-viz-gold-11)_62%,var(--mkt-ink))]",
  "bg-[color-mix(in_oklch,var(--hui-viz-mint-6)_55%,var(--mkt-frame))] text-[color-mix(in_oklch,var(--hui-viz-mint-11)_62%,var(--mkt-ink))]",
  "bg-[color-mix(in_oklch,var(--hui-viz-iris-6)_55%,var(--mkt-frame))] text-[color-mix(in_oklch,var(--hui-viz-iris-11)_62%,var(--mkt-ink))]",
]


/**
 * A centered desk. The topics are set large as the switch; above the list,
 * the person who answers that topic, with a face, a reply time and a way to
 * ask them.
 */
export function FaqCentered({
  title = "Before you ask your team to switch",
  description = "Short answers to what people ask us in the first call.",
  questions,
  topics,
  defaultOpen,
  id,
  className,
}: FaqCenteredProps) {
  const titleId = React.useId()
  const tabsId = React.useId()
  const groups = topics ?? (questions ? undefined : DEFAULT_TOPICS)
  const [active, setActive] = React.useState(0)
  const tabs = React.useRef<(HTMLButtonElement | null)[]>([])
  const [rule, setRule] = React.useState<{ left: number; top: number; width: number } | null>(
    null
  )

  const count = groups?.length ?? 0
  React.useLayoutEffect(() => {
    if (!count) return
    const measure = () => {
      const tab = tabs.current[active]
      const word = tab?.querySelector<HTMLElement>("[data-word]")
      if (tab && word)
        setRule({
          left: tab.offsetLeft + word.offsetLeft,
          top: tab.offsetTop + tab.offsetHeight - 2,
          width: word.offsetWidth,
        })
    }
    measure()
    window.addEventListener("resize", measure)
    document.fonts?.ready.then(measure)
    return () => window.removeEventListener("resize", measure)
  }, [active, count])

  const topic = groups?.[active]
  const people = [...new Set(groups?.map((group) => group.person?.name))]
  const tone = (name: string) => FACE_TONES[Math.max(0, people.indexOf(name)) % FACE_TONES.length]

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!groups) return
    const step =
      event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0
    const jump = event.key === "Home" ? 0 : event.key === "End" ? groups.length - 1 : null
    if (!step && jump === null) return
    event.preventDefault()
    const next = jump ?? (active + step + groups.length) % groups.length
    setActive(next)
    tabs.current[next]?.focus()
  }

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading align="center" titleId={titleId} title={title} description={description} />

        {groups && topic ? (
          <>
            <div
              role="tablist"
              aria-label="Topics"
              onKeyDown={onKeyDown}
              className="relative mx-auto mt-(--mkt-head-gap) flex max-w-[18rem] flex-wrap justify-center sm:max-w-full gap-x-[clamp(1.25rem,0.6rem+2.4vw,3rem)] gap-y-1"
            >
              {rule && (
                <span
                  aria-hidden="true"
                  className="absolute h-[2px] rounded-full bg-(--mkt-accent) motion-safe:transition-[left,top,width] motion-safe:duration-500 motion-safe:ease-(--mkt-ease)"
                  style={{ left: rule.left, top: rule.top, width: rule.width }}
                />
              )}
              {groups.map((group, index) => {
                const selected = index === active
                return (
                  <button
                    key={group.label}
                    ref={(node) => {
                      tabs.current[index] = node
                    }}
                    type="button"
                    role="tab"
                    id={`${tabsId}-tab-${index}`}
                    aria-selected={selected}
                    aria-controls={`${tabsId}-panel`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActive(index)}
                    className={cn(
                      "group/tab relative flex shrink-0 cursor-pointer items-start rounded-(--hui-radius-1) border-0 bg-transparent p-0 pt-1 pb-3.5 font-(family-name:--mkt-font-display) text-[clamp(1.5rem,1.1rem+1.5vw,2.375rem)] leading-[1.1] tracking-[-0.035em] whitespace-nowrap outline-none [font-weight:500] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-2 motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                      selected
                        ? "text-(--mkt-ink)"
                        : "text-[color-mix(in_oklch,var(--mkt-ink-soft)_80%,var(--mkt-paper))] hover:text-(--mkt-ink) active:text-(--mkt-ink-soft)"
                    )}
                  >
                    <span data-word="">{group.label}</span>
                    {/* Until the sliding rule is measured, the chosen word carries its own. */}
                    {selected && !rule && (
                      <span
                        aria-hidden="true"
                        className="absolute start-0 bottom-0 h-[2px] w-full rounded-full bg-(--mkt-accent)"
                      />
                    )}
                  </button>
                )
              })}
            </div>

            <div
              role="tabpanel"
              id={`${tabsId}-panel`}
              aria-labelledby={`${tabsId}-tab-${active}`}
              className="mx-auto mt-[clamp(2rem,1.5rem+1.5vw,3rem)] max-w-[52rem]"
            >
              {/* The person who answers this topic, above its answers. */}
              {topic.person && (
                <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-4 rounded-(--mkt-radius-panel) bg-(--mkt-wash) p-5 sm:flex-nowrap sm:p-6">
                  <div
                    key={`${topic.label}-${topic.person.name}`}
                    className="mkt-swap flex min-w-0 flex-1 items-center gap-4 sm:gap-5"
                  >
                    <Portrait
                      person={topic.person}
                      className={cn(
                        "size-14 text-[1.0625rem] tracking-[-0.01em] shadow-none sm:size-16 sm:text-[1.25rem]",
                        !topic.person.portrait && tone(topic.person.name)
                      )}
                    />
                    <div className="min-w-0">
                      <p className="m-0 text-[1.0625rem] leading-6 tracking-[-0.014em] text-(--mkt-ink-soft) [text-wrap:pretty]">
                        <span className="text-(--mkt-ink) [font-weight:500]">{topic.person.name}</span>
                        {topic.person.role && <>, {topic.person.role}</>}
                      </p>
                      {topic.replies && (
                        <p className="mkt-body mt-0.5 [font-size:0.9375rem] [text-wrap:pretty]">
                          {topic.replies}
                        </p>
                      )}
                    </div>
                  </div>
                  {topic.link && (
                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full shrink-0 bg-(--mkt-paper) [font-size:0.9375rem] sm:w-auto"
                      render={<a href={topic.link.href} />}
                    >
                      {topic.link.label}
                    </Button>
                  )}
                </div>
              )}
              {/*
               * Every topic's list sits in one cell, so the desk is as tall as
               * the longest topic and switching never moves the page.
               */}
              <div className="grid">
                {groups.map((group, index) => {
                  const shown = index === active
                  return (
                    <div
                      key={group.label}
                      aria-hidden={!shown || undefined}
                      inert={!shown}
                      className={cn(
                        "[grid-area:1/1] motion-safe:transition-[opacity,translate] motion-safe:ease-(--mkt-ease)",
                        shown
                          ? "opacity-100 motion-safe:duration-500"
                          : "pointer-events-none invisible translate-y-2 opacity-0 motion-safe:duration-200"
                      )}
                    >
                      <QuestionList
                        questions={group.questions}
                        defaultOpen={defaultOpen ?? 0}
                      />
                    </div>
                  )
                })}
              </div>

            </div>
          </>
        ) : (
          <MarketingContainer size="prose" className="px-0">
            <QuestionList
              questions={questions ?? []}
              defaultOpen={defaultOpen}
              className="mt-(--mkt-head-gap)"
            />
          </MarketingContainer>
        )}
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { FaqCenteredProps, FaqTopic }
