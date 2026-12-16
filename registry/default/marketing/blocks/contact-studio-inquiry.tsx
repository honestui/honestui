"use client"

import * as React from "react"

import { ThemedImage } from "@/registry/default/marketing/foundation/media-frame"
import { cn } from "@/lib/utils"
import {
  MarketingForm,
  type FormStatus,
  type MarketingField,
} from "@/registry/default/marketing/foundation/marketing-form"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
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

export const STUDIO_FIELDS: MarketingField[] = [
  {
    name: "service",
    label: "What do you need?",
    type: "choice",
    options: ["Identity", "Signs and wayfinding", "Website", "Not sure yet"],
    required: true,
  },
  {
    name: "scope",
    label: "What’s your budget?",
    type: "choice",
    options: ["Under €20k", "€20k to €60k", "Over €60k", "Help us decide"],
  },
  {
    name: "project",
    label: "Tell us about the place",
    placeholder: "Where is it? Who visits? What would you like to change?",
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
  title = "Write to the studio.",
  description = "Tell us about the place you have in mind. Inês or Rui will write back within three days.",
  notes = DEFAULT_NOTES,
  fields = STUDIO_FIELDS,
  letterTo = "Inês and Rui",
  submitLabel = "Send inquiry",
  note,
  onSubmit,
  success = onSubmit
    ? {
        title: "Thank you. It is on our desk.",
        description: "Inês or Rui will write back within three days, with questions or a time to talk.",
      }
    : {
        title: "Your letter is ready.",
        description: "This is a preview. The studio hasn’t received your letter.",
      },
  initialStatus,
  id,
  className,
}: ContactStudioInquiryProps) {
  const titleId = React.useId()
  const formRef = React.useRef<HTMLDivElement>(null)
  const initialAnswers = React.useMemo(
    () =>
      Object.fromEntries(
        fields.filter((field) => field.defaultValue).map((field) => [field.name, field.defaultValue!])
      ),
    [fields]
  )
  const [answers, setAnswers] = React.useState<Answers>(initialAnswers)
  const [received, setReceived] = React.useState<string | null>(initialStatus === "success" ? "today" : null)

  React.useEffect(() => {
    const node = formRef.current
    if (!node) return
    const clear = () => {
      setAnswers(initialAnswers)
      setReceived(null)
    }
    node.addEventListener("reset", clear, true)
    return () => node.removeEventListener("reset", clear, true)
  }, [initialAnswers])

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
        <MarketingHeading
          size="hero"
          id={titleId}
          className="-ms-[0.035em] text-[clamp(3rem,5.6vw,5.25rem)] leading-[1.035] tracking-[-0.033em]"
        >
          {title}
        </MarketingHeading>
        {description && <p className="mkt-lead mt-4 max-w-[34rem]">{description}</p>}
        <div className="mt-(--mkt-head-gap) grid gap-x-(--mkt-column-gap) gap-y-9 lg:grid-cols-12">
          <div
            ref={formRef}
            onChange={update}
            onInput={update}
            className="min-w-0 [--hui-control-height-lg:2.75rem] lg:order-2 lg:col-span-6 lg:col-start-7"
          >
            <MarketingForm
              fields={fields}
              submitLabel={submitLabel}
              note={note ?? (!onSubmit ? "Preview only. Your details stay on this page." : undefined)}
              success={success}
              onSubmit={send}
              initialStatus={initialStatus}
              className="[--mkt-accent-ink:#a82c12] [--mkt-accent-wash:#ffe4d9] dark:[--mkt-accent-ink:#ffa68b] dark:[--mkt-accent-wash:#42241b] [&_form]:gap-y-6 [&_label:has(input[type=radio])]:rounded-full"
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
                    answers={received && Object.keys(answers).length === 0 ? SAMPLE_ANSWERS : answers}
                    received={received}
                  />
                </div>
              )}
              {notes.length > 0 && (
                <dl
                  className={cn(
                    "order-last m-0 grid gap-y-3 border-t border-(--mkt-line) pt-4 lg:order-none",
                    letterTo && "lg:mt-7"
                  )}
                >
                  {notes.map((item) => (
                    <div key={item.label} className="flex min-w-0 flex-wrap justify-between gap-x-4 gap-y-1">
                      <dt className="mkt-meta">{item.label}</dt>
                      <dd className="m-0 text-sm leading-5 text-(--mkt-ink)">{item.text}</dd>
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
        "text-(--mkt-ink-soft) italic underline decoration-(--mkt-line-strong) underline-offset-[0.2em]",
        wide && "inline-block max-w-full"
      )}
    >
      {children}
    </span>
  )
}

/** The words of the letter, written out from the answers. */
function LetterBody({ to, fields, answers }: { to: string; fields: MarketingField[]; answers: Answers }) {
  const service = answers.service
  const scope = answers.scope
  const place = answers.project
  const name = answers.name
  // Any other fields a studio adds are listed plainly under the letter.
  const others = fields.filter(
    (field) => !["service", "scope", "project", "name", "email"].includes(field.name) && answers[field.name]
  )

  return (
    <>
      <p className="m-0 text-(--mkt-ink-soft)">Dear {to},</p>
      <p className="m-0 mt-5 [text-wrap:pretty]">
        We are looking for{" "}
        {service ? (
          <span className="[font-weight:500]">
            {service === "Not sure yet" ? "help, though we are not sure what kind yet" : service.toLowerCase()}
          </span>
        ) : (
          <Blank>your service</Blank>
        )}
        {scope && scope !== "Help us decide" ? (
          <>
            , with a budget of{" "}
            <span className="[font-weight:500]">{scope.replace("Under", "under").replace("Over", "over")}</span>
            .
          </>
        ) : scope === "Help us decide" ? (
          <>, and would like your help setting a budget.</>
        ) : (
          "."
        )}
      </p>
      <p className="m-0 mt-5 max-h-[9em] min-w-0 overflow-auto whitespace-pre-line [overflow-wrap:anywhere] [text-wrap:pretty]">
        {place ? place : <Blank wide>Where it is, who comes, and what should change.</Blank>}
      </p>
      <p className="m-0 mt-8 text-(--mkt-ink-soft)">With thanks,</p>
      <p className="m-0">
        {name ? <span className="[font-weight:500]">{name}</span> : <Blank>Your name</Blank>}
        {answers.email && (
          <span className="block text-[0.9375rem] [overflow-wrap:anywhere] leading-6 text-(--mkt-ink-soft)">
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
      <figcaption className="mkt-meta sr-only">
        {received ? "Your inquiry, as it arrived" : "Your inquiry, as we will read it"}
      </figcaption>
      <div
        className={cn(
          "mkt-serif relative grid min-w-0 overflow-hidden rounded-[3px] bg-[#f7f2e8] px-6 pt-8 pb-7 text-[1.125rem] leading-[1.5] tracking-[-0.012em] text-(--mkt-ink) shadow-[0_0_0_1px_#4d270c1a,0_5px_15px_-7px_#4d270c26] [overflow-wrap:anywhere] sm:p-9 sm:text-[1.3125rem] dark:bg-[#28251f]",
          "motion-safe:transition-[transform,background-color] motion-safe:duration-500 motion-safe:ease-(--mkt-ease)",
          received && "shadow-(--mkt-frame-shadow) motion-safe:-rotate-1"
        )}
      >
        <div
          aria-hidden="true"
          className="mb-6 flex min-h-16 items-start justify-between gap-4 border-b border-(--mkt-line-strong) pb-4"
        >
          <span className="max-w-[60%] font-(family-name:--hui-font-body) text-xs leading-5 tracking-[0.08em] text-(--mkt-ink-soft) uppercase">
            Project inquiry
          </span>
          {!received && (
            <span className="relative me-1 block h-[4.5rem] w-15 shrink-0 rotate-[6deg] border-[3px] border-dotted border-[#f8f2e8] bg-[#9e745b] p-1 shadow-xs">
              <span className="relative block size-full border-2 border-[#f8f2e8]">
                <ThemedImage image={{ src: "/marketing/museum.webp", alt: "" }} />
              </span>
            </span>
          )}
        </div>
        {/*
         * A filled-in sample sits unseen under the live letter, so the card is
         * as tall as a finished letter from the start and typing never moves
         * the page.
         */}
        <div aria-hidden="true" className="invisible min-w-0 [grid-area:2/1]">
          <LetterBody to={to} fields={fields} answers={LONGEST_ANSWERS} />
        </div>
        <div className="min-w-0 [grid-area:2/1]">
          <LetterBody to={to} fields={fields} answers={answers} />
        </div>

        {/* A flat stamp, set once the inquiry is sent. */}
        {received && (
          <span
            role="status"
            className="mkt-swap absolute end-5 top-6 inline-flex -rotate-6 flex-col items-center rounded-full border-2 border-current px-3.5 py-2 text-center font-(family-name:--hui-font-body) text-[#ac3819] dark:text-[#ff9068]"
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
