"use client"

import * as React from "react"

import {
  ArrowUpRight,
  ChevronsDownUp,
  ChevronsUpDown,
  CreditCard,
  Database,
  Layers,
  UsersRound,
} from "honestui/icons"

import { Tabs, TabsList, TabsTab, TabsPanel } from "@/registry/default/ui/tabs"
import { Portrait } from "@/registry/default/marketing/foundation/person"
import { QuestionList } from "@/registry/default/marketing/foundation/question-list"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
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
  icon?: React.ReactNode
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

export const RECTO_TOPICS: FaqTopic[] = [
  {
    label: "Reviewers",
    icon: <UsersRound strokeWidth={1.75} aria-hidden="true" />,
    person: { name: "Lena Hoff", role: "Onboarding" },
    link: { label: "Ask Lena", href: "#contact" },
    replies: "Usually replies within two hours, on weekdays",
    questions: [
      {
        question: "Do reviewers need an account?",
        answer: (
          <p>
            No. Someone you invite can read, comment and approve from a link in their email. They only need an
            account to write.
          </p>
        ),
      },
      {
        question: "Can someone approve on behalf of a colleague who is away?",
        answer: (
          <p>
            Yes. A reviewer can name a stand-in for the dates they are out. The record shows who approved, and
            for whom.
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
    icon: <Layers strokeWidth={1.75} aria-hidden="true" />,
    person: { name: "Marcus Bell", role: "Product" },
    link: { label: "Ask Marcus", href: "#contact" },
    replies: "Usually replies the same day",
    questions: [
      {
        question: "What happens if a document changes after approval?",
        answer: (
          <p>
            The approved version stays published. Any edit starts a new version, and everyone who approved the
            last one is asked again. They see only what changed.
          </p>
        ),
      },
      {
        question: "Can we bring our existing documents?",
        answer: (
          <p>
            Yes. Import Word files, Google Docs or a folder of PDFs. Word and Google files keep their comments
            and tracked changes.
          </p>
        ),
      },
    ],
  },
  {
    label: "Data",
    icon: <Database strokeWidth={1.75} aria-hidden="true" />,
    person: { name: "Yuki Arai", role: "Security" },
    link: { label: "Ask Yuki", href: "#contact" },
    replies: "Usually replies within one working day",
    questions: [
      {
        question: "Where is our data kept?",
        answer: (
          <p>
            In Frankfurt by default, or in Virginia if you choose the US when you sign up. Backups stay in the
            same region.
          </p>
        ),
      },
      {
        question: "Can we leave with everything?",
        answer: (
          <p>
            Yes. Export every version as Word and PDF, with the approval record as a spreadsheet. The export
            stays available for 60 days after you cancel.
          </p>
        ),
      },
      {
        question: "Who at Recto can read our documents?",
        answer: (
          <p>
            No one, unless you open a support request and grant access to one document. That access ends when
            the request closes.
          </p>
        ),
      },
    ],
  },
  {
    label: "Billing",
    icon: <CreditCard strokeWidth={1.75} aria-hidden="true" />,
    person: { name: "Tomás Aller", role: "Finance" },
    link: { label: "Ask Tomás", href: "#contact" },
    replies: "Usually replies within two hours, on weekdays",
    questions: [
      {
        question: "How does billing work for people who join mid-month?",
        answer: (
          <p>
            You pay for the days they can write. On yearly billing, we add the rest of the year to your next
            invoice and never charge for a seat you removed.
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

function Answers({ topic, defaultOpen }: { topic: FaqTopic; defaultOpen?: number }) {
  const { person, link, replies, questions } = topic
  const [expanded, setExpanded] = React.useState<string[]>(() =>
    defaultOpen !== undefined && questions[defaultOpen] ? [String(defaultOpen)] : []
  )
  const all = questions.every((_, index) => expanded.includes(String(index)))
  return (
    <div className="mkt-swap">
      {questions.length > 1 && (
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <p className="mkt-meta tabular-nums">{questions.length} questions</p>
          <Button
            variant="ghost"
            size="sm"
            className="-me-2 gap-1.5 text-sm"
            onClick={() => setExpanded(all ? [] : questions.map((_, index) => String(index)))}
          >
            {all ? (
              <ChevronsDownUp aria-hidden="true" strokeWidth={1.75} />
            ) : (
              <ChevronsUpDown aria-hidden="true" strokeWidth={1.75} />
            )}
            {all ? "Collapse all" : "Expand all"}
          </Button>
        </div>
      )}
      <QuestionList questions={questions} value={expanded} onValueChange={setExpanded} variant="cards" />
      {(person || link) && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 sm:mt-8 sm:flex-nowrap sm:px-2">
          {person && (
            <div className="flex min-w-0 items-center gap-3.5">
              <Portrait person={person} className="size-12 sm:size-14" />
              <div className="min-w-0">
                <p className="m-0 flex flex-wrap gap-x-2 text-base leading-snug">
                  <span className="font-medium">{person.name}</span>
                  {person.role && <span className="text-(--mkt-ink-soft)">{person.role}</span>}
                </p>
                {replies && <p className="mkt-meta mt-0.5 text-pretty">{replies}</p>}
              </div>
            </div>
          )}
          {link && (
            <Button
              variant="outline"
              size="lg"
              className="w-full rounded-full text-[0.9375rem] sm:w-auto"
              render={
                <a
                  href={link.href}
                  target={link.external ? "_blank" : undefined}
                  rel={link.external ? "noopener noreferrer" : undefined}
                />
              }
            >
              {link.label}
              {link.external && <span className="sr-only"> (opens in a new tab)</span>}
              <ArrowUpRight aria-hidden="true" strokeWidth={1.75} />
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

export function FaqCentered({
  title = "Thinking of switching?",
  description = "Answers to the questions teams ask before moving to Recto.",
  questions,
  topics,
  defaultOpen,
  id,
  className,
}: FaqCenteredProps) {
  const titleId = React.useId()
  const groups = topics ?? (questions ? undefined : RECTO_TOPICS)
  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading align="center" titleId={titleId} title={title} description={description} />
        <div className="mx-auto mt-7 max-w-[47rem] sm:mt-9">
          {groups?.length ? (
            <Tabs defaultValue={0} className="gap-6 sm:gap-8">
              <TabsList
                aria-label="Topics"
                activateOnFocus
                className="mx-auto grid w-full grid-cols-2 gap-1 overflow-visible rounded-[21px] bg-(--mkt-wash) p-1.5 sm:flex sm:w-fit sm:max-w-full sm:flex-wrap sm:rounded-full"
                indicatorClassName="rounded-[16px] bg-(--mkt-ink) sm:rounded-full"
              >
                {groups.map((group, index) => (
                  <TabsTab
                    key={group.label}
                    value={index}
                    className="h-auto min-h-11 gap-2 rounded-2xl px-2 py-2 text-[0.9375rem]! leading-tight! font-medium! whitespace-normal [overflow-wrap:anywhere] data-active:text-(--mkt-paper)! sm:rounded-full sm:px-[clamp(0.85rem,2vw,1.5rem)] [&>svg]:size-4.5"
                  >
                    {group.icon}
                    {group.label}
                  </TabsTab>
                ))}
              </TabsList>
              {groups.map((topic, index) => (
                <TabsPanel key={topic.label} keepMounted value={index}>
                  <Answers topic={topic} defaultOpen={defaultOpen ?? 0} />
                </TabsPanel>
              ))}
            </Tabs>
          ) : questions?.length ? (
            <Answers topic={{ label: "Questions", questions }} defaultOpen={defaultOpen} />
          ) : null}
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { FaqCenteredProps, FaqTopic }
