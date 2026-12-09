"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  MarketingForm,
  type FormStatus,
  type MarketingField,
} from "@/registry/default/marketing/foundation/marketing-form"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { MarketingHeading } from "@/registry/default/marketing/foundation/section-heading"

interface ContactStudioInquiryProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** How the studio works, in two or three short notes. */
  notes?: { label: string; text: React.ReactNode }[]
  fields?: MarketingField[]
  /**
   * Who the inquiry is addressed to. Beside the form, the answers are set as
   * a letter to them while the visitor writes. Pass null to leave it out.
   */
  letterTo?: string | null
  submitLabel?: string
  note?: React.ReactNode
  success?: { title: string; description: React.ReactNode }
  onSubmit?: (data: FormData) => Promise<void> | void
  initialStatus?: FormStatus
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_NOTES = [
  { label: "Availability", text: "Taking two projects for spring 2027." },
  { label: "First reply", text: "From Inês or Rui, within three days." },
  {
    label: "Prefer email",
    text: (
      <a
        href="mailto:hello@ferrow.example"
        className="mkt-link inline-block [overflow-wrap:anywhere]"
        data-underline=""
        data-touch=""
      >
        hello@ferrow.example
      </a>
    ),
  },
]

const DEFAULT_FIELDS: MarketingField[] = [
  {
    name: "service",
    label: "What do you need?",
    type: "choice",
    options: ["Identity", "Signs and wayfinding", "Website", "Not sure yet"],
    required: true,
  },
  {
    name: "scope",
    label: "Roughly what budget?",
    type: "choice",
    options: ["Under €20k", "€20k to €60k", "Over €60k", "Help us decide"],
  },
  {
    name: "project",
    label: "Tell us about the place",
    type: "textarea",
    rows: 5,
    required: true,
  },
  {
    name: "name",
    label: "Your name",
    autoComplete: "name",
    required: true,
    half: true,
  },
  {
    name: "email",
    label: "Email",
    type: "email",
    autoComplete: "email",
    required: true,
    half: true,
  },
]

/** Stands in for a real request, so every state can be seen in a preview. */
const pretendToSend = () => new Promise<void>((resolve) => setTimeout(resolve, 900))

type Answers = Record<string, string>

/** Shown in the letter when the block starts already sent, as in a preview. */
const SAMPLE_ANSWERS: Answers = {
  service: "Signs and wayfinding",
  scope: "€20k to €60k",
  project:
    "A covered market in Matosinhos, rebuilt after the fire. Fishermen at dawn, families at weekends. In a year, people should find the stalls without asking.",
  name: "Marta Lopes",
  email: "marta@mercado.example",
}

/** The longest letter the answers can make, used only to size the card. */
const LONGEST_ANSWERS: Answers = {
  ...SAMPLE_ANSWERS,
  service: "Not sure yet",
  project: `${SAMPLE_ANSWERS.project} ${SAMPLE_ANSWERS.project}`,
}

const read = (form: HTMLFormElement): Answers => {
  const answers: Answers = {}
  new FormData(form).forEach((value, key) => {
    if (typeof value === "string") answers[key] = value.trim()
  })
  return answers
}

/**
 * A project brief, asked for in the order people think about one. Beside the
 * form, the answers are set as the letter the studio will read, and once it is
 * sent the letter is marked as received.
 */
export function ContactStudioInquiry({
  title = "Start with the place.",
  description = "A few lines are enough. We read every inquiry and say so when we are not the right studio.",
  notes = DEFAULT_NOTES,
  fields = DEFAULT_FIELDS,
  letterTo = "Inês and Rui",
  submitLabel = "Send inquiry",
  note,
  success = {
    title: "Thank you. It is on our desk.",
    description: "Inês or Rui will write back within three days, with questions or a time to talk.",
  },
  onSubmit,
  initialStatus,
  id,
  className,
}: ContactStudioInquiryProps) {
  const titleId = React.useId()
  const formRef = React.useRef<HTMLDivElement>(null)
  const [answers, setAnswers] = React.useState<Answers>({})
  const [received, setReceived] = React.useState<string | null>(
    initialStatus === "success" ? "today" : null
  )

  React.useEffect(() => {
    const node = formRef.current
    if (!node) return
    const clear = () => {
      setAnswers({})
      setReceived(null)
    }
    node.addEventListener("reset", clear, true)
    return () => node.removeEventListener("reset", clear, true)
  }, [])

  const update = (event: React.FormEvent<HTMLDivElement>) => {
    const form = (event.target as HTMLInputElement).form
    if (form) setAnswers(read(form))
  }

  const send = async (data: FormData) => {
    await (onSubmit ?? pretendToSend)(data)
    setReceived(new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long" }))
  }

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <MarketingHeading size="hero" id={titleId} className="-ms-[0.04em] max-w-[12em]">
          {title}
        </MarketingHeading>
        {description && <p className="mkt-lead mt-6 max-w-[34rem]">{description}</p>}
        <div className="mt-[clamp(2.75rem,1.75rem+4vw,5.5rem)] grid gap-x-(--mkt-column-gap) gap-y-14 lg:grid-cols-12">
          <div
            ref={formRef}
            onChange={update}
            onInput={update}
            className="[--hui-control-height-lg:3rem] lg:order-2 lg:col-span-6 lg:col-start-7"
          >
            <MarketingForm
              fields={fields}
              submitLabel={submitLabel}
              note={note}
              success={success}
              onSubmit={send}
              initialStatus={initialStatus}
              className="[&_form]:gap-y-8 [&_label:has(input[type=radio])]:min-h-12"
            />
          </div>

          {/* On a phone the letter comes before the form and the notes after it. */}
          <div className="contents lg:order-1 lg:col-span-6 lg:block lg:pe-[clamp(0rem,-2rem+4vw,3rem)]">
            <div className="contents lg:sticky lg:top-8 lg:block">
              {letterTo && (
                <div className="-order-1 lg:order-none">
                  <Letter
                    to={letterTo}
                    fields={fields}
                    answers={
                      received && Object.keys(answers).length === 0 ? SAMPLE_ANSWERS : answers
                    }
                    received={received}
                  />
                </div>
              )}
              {notes.length > 0 && (
                <dl
                  className={cn(
                    "order-last m-0 grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-3 lg:order-none",
                    letterTo && "lg:mt-10"
                  )}
                >
                  {notes.map((item) => (
                    <div key={item.label} className="min-w-0">
                      <dt className="mkt-meta">{item.label}</dt>
                      <dd className="m-0 mt-1.5 text-[1rem] leading-6 tracking-[-0.011em] text-(--mkt-ink)">
                        {item.text}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

/** A blank the visitor has not filled yet. */
function Blank({ children, wide }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <span
      className={cn(
        "rounded-(--hui-radius-1) bg-[color-mix(in_oklch,var(--mkt-ink)_7%,transparent)] px-1.5 text-(--mkt-ink-soft) [box-decoration-break:clone]",
        wide && "inline-block min-w-[8em]"
      )}
    >
      {children}
    </span>
  )
}

/** The inquiry as the studio will read it, written out from the answers. */
/** The words of the letter, written out from the answers. */
function LetterBody({
  to,
  fields,
  answers,
}: {
  to: string
  fields: MarketingField[]
  answers: Answers
}) {
  const service = answers.service
  const scope = answers.scope
  const place = answers.project
  const name = answers.name
  // Any other fields a studio adds are listed plainly under the letter.
  const others = fields.filter(
    (field) =>
      !["service", "scope", "project", "name", "email"].includes(field.name) && answers[field.name]
  )

  return (
    <>
      <p className="m-0 text-(--mkt-ink-soft)">Dear {to},</p>
      <p className="m-0 mt-5 [text-wrap:pretty]">
        We are looking for{" "}
        {service ? (
          <span className="[font-weight:500]">
            {service === "Not sure yet"
              ? "help, though we are not sure what kind yet"
              : service.toLowerCase()}
          </span>
        ) : (
          <Blank>what you need</Blank>
        )}
        {scope && scope !== "Help us decide" ? (
          <>
            , with a budget of{" "}
            <span className="[font-weight:500]">
              {scope.replace("Under", "under").replace("Over", "over")}
            </span>
            .
          </>
        ) : scope === "Help us decide" ? (
          <>, and would like your help setting a budget.</>
        ) : (
          "."
        )}
      </p>
      <p className="m-0 mt-5 line-clamp-4 whitespace-pre-line [text-wrap:pretty]">
        {place ? place : <Blank wide>Where it is, who comes, and what should change.</Blank>}
      </p>
      <p className="m-0 mt-8 text-(--mkt-ink-soft)">With thanks,</p>
      <p className="m-0">
        {name ? <span className="[font-weight:500]">{name}</span> : <Blank>Your name</Blank>}
        {answers.email && (
          <span className="block truncate text-[0.9375rem] leading-6 text-(--mkt-ink-soft)">
            {answers.email}
          </span>
        )}
      </p>
      {others.length > 0 && (
        <p className="mkt-meta mt-4">
          {others.map((field) => `${field.label} ${answers[field.name]}`).join(" · ")}
        </p>
      )}
    </>
  )
}

function Letter({
  to,
  fields,
  answers,
  received,
}: {
  to: string
  fields: MarketingField[]
  answers: Answers
  received: string | null
}) {
  return (
    <figure className="m-0">
      <figcaption className="mkt-meta mb-4">
        {received ? "Your inquiry, as it arrived" : "Your inquiry, as we will read it"}
      </figcaption>
      <div
        className={cn(
          "relative grid overflow-hidden rounded-(--mkt-radius-panel) bg-(--mkt-wash) p-7 text-[1.125rem] leading-[1.6] tracking-[-0.014em] text-(--mkt-ink) sm:p-10 lg:text-[1.25rem]",
          "motion-safe:transition-[transform,background-color] motion-safe:duration-500 motion-safe:ease-(--mkt-ease)",
          received &&
            "bg-(--mkt-frame) shadow-(--mkt-frame-shadow) motion-safe:-rotate-1"
        )}
      >
        {/*
         * A filled-in sample sits unseen under the live letter, so the card is
         * as tall as a finished letter from the start and typing never moves
         * the page.
         */}
        <div aria-hidden="true" className="invisible [grid-area:1/1]">
          <LetterBody to={to} fields={fields} answers={LONGEST_ANSWERS} />
        </div>
        <div className="[grid-area:1/1]">
          <LetterBody to={to} fields={fields} answers={answers} />
        </div>

        {/* A flat stamp, set once the inquiry is sent. */}
        {received && (
          <span
            role="status"
            className="mkt-swap absolute end-6 top-6 inline-flex -rotate-6 flex-col items-center rounded-(--mkt-radius-control) px-3.5 py-2 text-center text-(--mkt-accent-ink) shadow-[inset_0_0_0_2px_var(--mkt-accent)]"
          >
            <span className="text-[0.875rem] leading-5 [font-weight:600]">Received</span>
            <span className="text-[0.8125rem] leading-4 tabular-nums">
              {received === "today" ? "Today" : received}
            </span>
          </span>
        )}
      </div>
    </figure>
  )
}

export type { ContactStudioInquiryProps }
