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
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingLink } from "@/registry/default/marketing/foundation/types"
import {
  CAST,
  SceneAvatar,
  SceneStatus,
  type CastMember,
} from "@/registry/default/marketing/scenes/parts"

interface ContactDetail {
  label: string
  /** A link, or plain lines of text. */
  value: MarketingLink | string[]
}

interface ContactPerson {
  who: CastMember
  /** What they answer, in a few words. */
  answers: string
  /** The `topic` option that goes to them. */
  topic?: string
}

interface ContactSplitFormProps {
  title?: React.ReactNode
  description?: React.ReactNode
  details?: ContactDetail[]
  /**
   * The people who read the messages. When a person's `topic` matches the
   * chosen option of the field named `topic`, the message goes to them.
   */
  people?: ContactPerson[]
  fields?: MarketingField[]
  submitLabel?: string
  note?: React.ReactNode
  success?: { title: string; description: React.ReactNode }
  onSubmit?: (data: FormData) => Promise<void> | void
  initialStatus?: FormStatus
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_DETAILS: ContactDetail[] = [
  { label: "Email", value: { label: "help@recto.example", href: "mailto:help@recto.example" } },
  { label: "Phone", value: { label: "+46 8 555 0142", href: "tel:+4685550142" } },
  { label: "Office", value: ["Hornsgatan 48", "118 21 Stockholm"] },
]

const DEFAULT_PEOPLE: ContactPerson[] = [
  { who: "priya", answers: "How to use Recto", topic: "Using Recto" },
  { who: "tomas", answers: "Plans and invoices", topic: "Billing" },
  { who: "ines", answers: "Security, data, contracts", topic: "Security and data" },
  { who: "mara", answers: "Ideas for the product", topic: "An idea for Recto" },
  { who: "jonas", answers: "Everything else", topic: "Something else" },
]

const DEFAULT_FIELDS: MarketingField[] = [
  { name: "name", label: "Name", autoComplete: "name", required: true, half: true },
  {
    name: "email",
    label: "Work email",
    type: "email",
    autoComplete: "email",
    required: true,
    half: true,
  },
  {
    name: "topic",
    label: "What is it about?",
    type: "select",
    options: ["Using Recto", "Billing", "Security and data", "An idea for Recto", "Something else"],
    required: true,
  },
  {
    name: "message",
    label: "Message",
    type: "textarea",
    required: true,
    rows: 5,
  },
]

const DEFAULT_NOTE = "We reply within one working day."

const DEFAULT_SUCCESS = {
  title: "Thanks, we have it.",
  description: "One of us will reply by email within one working day.",
}

/** Stands in for a real request, so every state can be seen in a preview. */
const pretendToSend = () => new Promise<void>((resolve) => setTimeout(resolve, 900))

const firstName = (who: CastMember) => CAST[who].name.split(" ")[0]

/**
 * An introduction and the people who answer, beside a form that finishes
 * well. Choosing a topic shows who will read the message, and the line
 * beside the button names them.
 */
export function ContactSplitForm({
  title = "Write to a person.",
  description = "Your message goes to the five of us who build Recto. We answer in English, Swedish and German.",
  details = DEFAULT_DETAILS,
  people = DEFAULT_PEOPLE,
  fields = DEFAULT_FIELDS,
  submitLabel = "Send message",
  note = DEFAULT_NOTE,
  success,
  onSubmit,
  initialStatus,
  id,
  className,
}: ContactSplitFormProps) {
  const titleId = React.useId()
  const formRef = React.useRef<HTMLDivElement>(null)
  const [topic, setTopic] = React.useState("")
  const [sent, setSent] = React.useState<{ message: string; time: string } | null>(null)

  const reader = people.find((person) => person.topic && person.topic === topic)

  // "Send another" resets the form, and the topic with it.
  React.useEffect(() => {
    const host = formRef.current
    if (!host) return
    const clear = () => {
      setTopic("")
      setSent(null)
    }
    host.addEventListener("reset", clear, true)
    return () => host.removeEventListener("reset", clear, true)
  }, [])

  // Choosing a person picks their topic in the form, as if chosen there.
  const choose = (value: string) => {
    const select = formRef.current?.querySelector<HTMLSelectElement>('select[name="topic"]')
    if (!select || !Array.from(select.options).some((option) => option.value === value)) return
    select.value = value
    select.dispatchEvent(new Event("change", { bubbles: true }))
  }

  const send = async (data: FormData) => {
    await (onSubmit ?? pretendToSend)(data)
    setSent({
      message: String(data.get("message") ?? "").trim(),
      time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
    })
  }

  const done: { title: string; description: React.ReactNode } =
    success ??
    (reader && sent
      ? {
          title: `${firstName(reader.who)} has it.`,
          description: (
            <>
              {firstName(reader.who)} reads every message about {reader.answers.toLowerCase()},
              and will reply by email within one working day.
              <SentNote who={reader.who} message={sent.message} time={sent.time} />
            </>
          ),
        }
      : DEFAULT_SUCCESS)

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="grid gap-x-(--mkt-column-gap) gap-y-11 lg:grid-cols-12">
          <div className="lg:col-span-5 lg:pe-8">
            <SectionHeading titleId={titleId} title={title} description={description} />

            {people.length > 0 && (
              <ul
                aria-label="Who reads the messages"
                className="m-0 mt-10 flex list-none flex-wrap gap-2 p-0 lg:mt-12 lg:-ms-3 lg:grid lg:gap-0.5"
              >
                {people.map((person) => {
                  const chosen = reader?.who === person.who
                  return (
                    <li key={person.who}>
                      <button
                        type="button"
                        aria-pressed={chosen}
                        aria-label={`${CAST[person.who].name}, ${person.answers}`}
                        disabled={!person.topic || Boolean(sent)}
                        onClick={() => person.topic && choose(person.topic)}
                        className={cn(
                          "flex min-h-12 cursor-pointer items-center gap-3.5 rounded-(--mkt-radius-control) border-0 bg-transparent p-1 text-start outline-offset-2 focus-visible:[outline:var(--hui-focus-ring)] disabled:cursor-default lg:w-full lg:px-3 lg:py-2 motion-safe:transition-[background-color,opacity] motion-safe:duration-200 motion-safe:ease-(--mkt-ease)",
                          chosen ? "bg-(--mkt-wash)" : "enabled:hover:bg-(--mkt-wash)",
                          reader && !chosen && "opacity-40 enabled:hover:opacity-100"
                        )}
                      >
                        <SceneAvatar
                          aria-hidden="true"
                          who={person.who}
                          className={cn(
                            "size-11 text-[0.8125rem] lg:size-10",
                            chosen && "shadow-[0_0_0_2px_var(--mkt-paper),0_0_0_3.5px_var(--mkt-accent)]"
                          )}
                        />
                        <span aria-hidden="true" className="hidden min-w-0 flex-1 lg:block">
                          <span className="block truncate text-[1rem] leading-6 tracking-[-0.011em] text-(--mkt-ink) [font-weight:500]">
                            {CAST[person.who].name}
                          </span>
                          <span className="block truncate text-[0.9375rem] leading-6 text-(--mkt-ink-soft)">
                            {person.answers}
                          </span>
                        </span>
                        {chosen && (
                          <SceneStatus
                            status={sent ? "approved" : "waiting"}
                            label={sent ? "Has it" : "Reads it"}
                            className="mkt-swap hidden text-[0.875rem] lg:inline-flex"
                          />
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          <div
            ref={formRef}
            className="lg:col-span-7"
            onChange={(event) => {
              const target = event.target as EventTarget as HTMLSelectElement
              if (target.name === "topic") setTopic(target.value)
            }}
          >
            <div className="rounded-(--mkt-radius-panel) border border-(--mkt-line) bg-(--mkt-frame) p-5 [--hui-control-height-lg:3rem] sm:p-9 lg:p-12">
              {people.length > 0 && (
                <AddressLine people={people} reader={reader} sent={Boolean(sent)} />
              )}
              <MarketingForm
                fields={fields}
                submitLabel={submitLabel}
                note={
                  reader && note === DEFAULT_NOTE ? (
                    <>
                      <span className="text-(--mkt-ink)">{firstName(reader.who)}</span> replies
                      within one working day.
                    </>
                  ) : (
                    note
                  )
                }
                success={done}
                onSubmit={send}
                initialStatus={initialStatus}
                className="[&_form]:gap-y-6"
              />
            </div>
          </div>

          <dl className="m-0 grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-[repeat(3,auto)] sm:justify-start sm:gap-x-14 lg:col-span-12 lg:-mt-2 lg:border-t lg:border-(--mkt-line) lg:pt-8">
            {details.map((detail) => (
              <div key={detail.label} className="min-w-0 max-w-full">
                <dt className="mkt-meta">{detail.label}</dt>
                <dd className="m-0 mt-1.5 text-[1rem] leading-6 tracking-[-0.008em] text-(--mkt-ink) [overflow-wrap:anywhere]">
                  {Array.isArray(detail.value) ? (
                    detail.value.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))
                  ) : (
                    <a
                      href={detail.value.href}
                      className="mkt-link inline-block"
                      data-underline=""
                      data-touch=""
                    >
                      {detail.value.label}
                    </a>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

/**
 * The form's first line, like the To field of a letter: everyone who reads
 * the messages until a topic is chosen, then the one person it goes to.
 */
function AddressLine({
  people,
  reader,
  sent,
}: {
  people: ContactPerson[]
  reader?: ContactPerson
  sent: boolean
}) {
  return (
    <div className="mb-8 flex items-center gap-4 border-b border-(--mkt-line) pb-6 sm:mb-9">
      <span className="w-8 shrink-0 text-[0.9375rem] leading-6 text-(--mkt-ink-soft)">To</span>
      <p
        aria-live="polite"
        key={reader?.who ?? "everyone"}
        className="mkt-swap m-0 flex h-9 min-w-0 flex-1 items-center gap-3 text-[1.0625rem] leading-6 tracking-[-0.012em] text-(--mkt-ink)"
      >
        {reader ? (
          <>
            <SceneAvatar aria-hidden="true" who={reader.who} className="size-9 text-[0.75rem]" />
            <span className="min-w-0 truncate">
              <span className="[font-weight:500]">{CAST[reader.who].name}</span>
              <span className="text-(--mkt-ink-soft)">
                {" "}
                · {sent ? "has your message" : reader.answers}
              </span>
            </span>
          </>
        ) : (
          <>
            <span className="min-w-0 text-(--mkt-ink-soft)">
              <span className="text-(--mkt-ink)">All {people.length} of us</span>
              <span className="hidden sm:inline"> until you choose a topic</span>
            </span>
          </>
        )}
      </p>
    </div>
  )
}

/** The message as it arrived: who it went to, when, and its first lines. */
function SentNote({ who, message, time }: { who: CastMember; message: string; time: string }) {
  return (
    <span className="mt-7 block rounded-(--mkt-radius-control) bg-[color-mix(in_oklch,var(--mkt-ink)_4.5%,transparent)] p-4 text-[0.9375rem] leading-6 tracking-[-0.008em] sm:p-5">
      <span className="flex items-center gap-2.5 text-[0.875rem] leading-5">
        <SceneAvatar aria-hidden="true" who={who} />
        <span className="min-w-0 flex-1 truncate text-(--mkt-ink)">
          To {CAST[who].name}
          <span className="text-(--mkt-ink-soft)"> · {CAST[who].team}</span>
        </span>
        <span className="shrink-0 text-(--mkt-ink-soft) tabular-nums">{time}</span>
      </span>
      <span className="mt-3 line-clamp-3 block text-(--mkt-ink)">{message}</span>
      <span className="mt-3 flex items-center gap-1.5 text-[0.8125rem] leading-5 text-(--mkt-ink-soft)">
        <SceneStatus status="approved" label="Delivered" />
      </span>
    </span>
  )
}

export type { ContactDetail, ContactPerson, ContactSplitFormProps }
