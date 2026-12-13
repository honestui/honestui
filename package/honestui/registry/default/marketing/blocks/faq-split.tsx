"use client"

import * as React from "react"
import { Search as SearchIcon, X as XIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { EXAMPLE_QUESTIONS } from "@/registry/default/marketing/foundation/example-questions"
import { Portrait } from "@/registry/default/marketing/foundation/person"
import { QuestionList } from "@/registry/default/marketing/foundation/question-list"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"
import type {
  MarketingLink,
  MarketingPerson,
  MarketingQuestion,
} from "@/registry/default/marketing/foundation/types"
import { Button } from "@/registry/default/ui/button"

interface FaqSplitProps {
  title?: React.ReactNode
  description?: React.ReactNode
  questions?: MarketingQuestion[]
  defaultOpen?: number
  /** Shows a field that narrows the list as the visitor types. */
  searchable?: boolean
  /** Who answers when the list does not. */
  contact?: {
    people: MarketingPerson[]
    title: string
    description: string
    link: MarketingLink
  }
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_CONTACT: NonNullable<FaqSplitProps["contact"]> = {
  people: [
    { name: "Lena Hoff", role: "Reviewers and billing" },
    { name: "Marcus Bell", role: "Versions and imports" },
    { name: "Yuki Arai", role: "Data and security" },
  ],
  title: "Something else?",
  description: "A person replies within one working day.",
  link: { label: "Ask us", href: "#contact" },
}

/**
 * The line runs across the page. Under it, the people who answer sit beside
 * a list the visitor can search.
 */
export function FaqSplit({
  title = "Questions, answered plainly.",
  description = "The ones we hear most, about reviewers, versions, data and billing.",
  questions = EXAMPLE_QUESTIONS,
  defaultOpen = 0,
  searchable = true,
  contact = DEFAULT_CONTACT,
  id,
  className,
}: FaqSplitProps) {
  const titleId = React.useId()
  const searchId = React.useId()
  const search = React.useRef<HTMLInputElement>(null)
  const [query, setQuery] = React.useState("")
  const needle = query.trim().toLowerCase()

  const shown = React.useMemo(
    () =>
      needle
        ? questions.filter((item) =>
            `${item.question} ${textOf(item.answer)}`.toLowerCase().includes(needle)
          )
        : questions,
    [questions, needle]
  )
  const empty = needle.length > 0 && shown.length === 0

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        {/* The line runs across the page; the desk sits under it. */}
        <MarketingHeading id={titleId} className="-ms-[0.04em] max-w-[18em] [text-wrap:balance]">
          {title}
        </MarketingHeading>

        <div className="mt-(--mkt-head-gap) grid grid-cols-1 gap-x-(--mkt-column-gap) gap-y-10 lg:grid-cols-12">
          <div className="lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
            {description && <p className="mkt-lead m-0 max-w-[24rem]">{description}</p>}
            {contact && (
              <div className="mt-10 hidden lg:block">
                <FaqContact contact={contact} asking={empty ? query.trim() : undefined} />
              </div>
            )}
          </div>
          <div className="lg:col-span-8">
            {searchable && (
              <div className="mb-4">
                <div
                  className="group/search flex h-14 cursor-text items-center gap-2 sm:gap-3.5 rounded-full bg-(--mkt-wash) px-4 sm:px-5.5 motion-safe:transition-[background-color,box-shadow] motion-safe:duration-200 motion-safe:ease-(--mkt-ease) has-focus-visible:bg-(--mkt-paper) has-focus-visible:shadow-[inset_0_0_0_2px_var(--mkt-ink)] hover:bg-[color-mix(in_oklch,var(--mkt-wash),var(--mkt-ink)_4%)]"
                >
                  <SearchIcon aria-hidden="true" className="size-5 shrink-0 text-(--mkt-ink-soft)" strokeWidth={1.5} />
                  <label htmlFor={searchId} className="sr-only">Search the questions</label>
                  <input
                    ref={search}
                    id={searchId}
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    onKeyDown={(event) => !event.nativeEvent.isComposing && event.key === "Escape" && setQuery("")}
                    placeholder="Search questions"
                    autoComplete="off"
                    className="h-full min-w-0 flex-1 border-0 bg-transparent text-[1.0625rem] tracking-[-0.01em] text-(--mkt-ink) outline-none placeholder:text-(--mkt-ink-soft) [&::-webkit-search-cancel-button]:appearance-none"
                  />
                  <span aria-live="polite" className="mkt-meta shrink-0 text-end tabular-nums">
                    {needle ? `${shown.length} of ${questions.length}` : ""}
                  </span>
                  {query && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("")
                        search.current?.focus()
                      }}
                      className="-me-2 flex size-9 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-(--mkt-ink-soft) hover:bg-(--mkt-line) hover:text-(--mkt-ink) focus-visible:[outline:var(--hui-focus-ring)] active:bg-(--mkt-line-strong) motion-safe:transition-colors motion-safe:duration-150"
                    >
                      <XIcon aria-hidden="true" className="size-4.5" strokeWidth={1.5} />
                      <span className="sr-only">Clear search</span>
                    </button>
                  )}
                </div>
              </div>
            )}
            {empty ? (
              <div className="mkt-swap border-y-[0.5px] border-(--mkt-line-strong) py-10">
                <p className="m-0 [overflow-wrap:anywhere] text-[1.0625rem] leading-6.5 tracking-[-0.014em] text-(--mkt-ink) [font-weight:500] [hanging-punctuation:first]">
                  Nothing on “{query.trim()}” yet.
                </p>
                <p className="mkt-body mt-1.5">
                  {contact ? "Send it to the people who answer these, and the reply comes to you." : "Try a shorter word."}
                </p>
              </div>
            ) : (
              <QuestionList
                key={needle ? JSON.stringify(shown.map((item) => item.question)) : "all"}
                questions={shown}
                defaultOpen={defaultOpen}
                openAll={needle.length > 0 && shown.length <= 3}
                highlight={needle}
              />
            )}
            {contact && (
              <div className="mt-9 lg:hidden">
                <FaqContact contact={contact} asking={empty ? query.trim() : undefined} />
              </div>
            )}
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

/** The plain text of an answer, so a search can match its words too. */
function textOf(node: React.ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return ""
  if (typeof node === "string" || typeof node === "number") return String(node)
  if (Array.isArray(node)) return node.map(textOf).join(" ")
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children)
  return ""
}

/** Tinted grounds for faces with no photo, one per person in turn. */
const FACE_TONES = [
  "bg-[color-mix(in_oklch,var(--hui-viz-sky-6)_55%,var(--mkt-frame))] text-[color-mix(in_oklch,var(--hui-viz-sky-11)_62%,var(--mkt-ink))]",
  "bg-[color-mix(in_oklch,var(--hui-viz-gold-6)_55%,var(--mkt-frame))] text-[color-mix(in_oklch,var(--hui-viz-gold-11)_62%,var(--mkt-ink))]",
  "bg-[color-mix(in_oklch,var(--hui-viz-mint-6)_55%,var(--mkt-frame))] text-[color-mix(in_oklch,var(--hui-viz-mint-11)_62%,var(--mkt-ink))]",
  "bg-[color-mix(in_oklch,var(--hui-viz-iris-6)_55%,var(--mkt-frame))] text-[color-mix(in_oklch,var(--hui-viz-iris-11)_62%,var(--mkt-ink))]",
]


function FaqContact({
  contact,
  asking,
}: {
  contact: NonNullable<FaqSplitProps["contact"]>
  /** A question the list could not answer, carried into the card. */
  asking?: string
}) {
  return (
    <div
      className={cn(
        "rounded-(--mkt-radius-panel) p-6 motion-safe:transition-colors motion-safe:duration-500 motion-safe:ease-(--mkt-ease) sm:p-7",
        asking ? "bg-(--mkt-accent-wash)" : "bg-(--mkt-wash)"
      )}
    >
      <p
        key={asking ? "asking" : "idle"}
        className="mkt-swap m-0 text-(length:--mkt-size-title) leading-[1.3] tracking-[-0.019em] text-(--mkt-ink) [font-weight:500] [hanging-punctuation:first] [overflow-wrap:anywhere]"
      >
        {asking ? `“${asking}”` : contact.title}
      </p>
      <p className="mkt-body mt-1.5">{contact.description}</p>
      <ul className="m-0 mt-6 flex list-none flex-col gap-3.5 p-0">
        {contact.people.map((person, index) => (
          <li key={person.name} className="flex items-center gap-3.5">
            <Portrait
              person={person}
              className={cn(
                "size-11 text-[0.875rem] shadow-none",
                !person.portrait && FACE_TONES[index % FACE_TONES.length]
              )}
            />
            <span className="min-w-0">
              <span className="block text-[0.9375rem] leading-5 tracking-[-0.008em] text-(--mkt-ink) [font-weight:500]">
                {person.name}
              </span>
              {person.role && <span className="mkt-meta block">{person.role}</span>}
            </span>
          </li>
        ))}
      </ul>
      <Button
        variant={asking ? "default" : "outline"}
        size="lg"
        className="mt-7 [font-size:0.9375rem]"
        render={<a href={contact.link.href} />}
      >
        {asking ? "Send this question" : contact.link.label}
      </Button>
    </div>
  )
}

export type { FaqSplitProps }
