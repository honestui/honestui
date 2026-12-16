"use client"

import * as React from "react"
import { ArrowRight, Check, Mail, MapPin, Phone, Send } from "honestui/icons"

import { cn } from "@/lib/utils"
import {
  MarketingForm,
  type FormStatus,
  type MarketingField,
} from "@/registry/default/marketing/foundation/marketing-form"
import { MarketingContainer, MarketingSection } from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingLink, MarketingPerson } from "@/registry/default/marketing/foundation/types"
import { Portrait } from "@/registry/default/marketing/foundation/person"
import { CAST, type CastMember } from "@/registry/default/marketing/scenes/parts"

interface ContactDetail {
  label: string
  /** A link, or plain lines of text. */
  value: MarketingLink | string[]
}

type ContactPerson = ({ who: CastMember; person?: never } | { person: MarketingPerson; who?: never }) & {
  /** What they answer, in a few words. */
  answers: string
  /** The `topic` option that goes to them. */
  topic?: string
}
const profile = (contact: ContactPerson): MarketingPerson => contact.person ?? CAST[contact.who]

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

export const CONTACTS: ContactPerson[] = [
  { person: { name: "Lena Hoff" }, answers: "Getting started", topic: "Using Recto" },
  { who: "tomas", answers: "Plans and invoices", topic: "Billing" },
  { person: { name: "Yuki Arai" }, answers: "Security and data", topic: "Security and data" },
  { person: { name: "Marcus Bell" }, answers: "Documents and imports", topic: "Documents" },
  { who: "mara", answers: "Ideas and other questions", topic: "Something else" },
]

export const CONTACT_FIELDS: MarketingField[] = [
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
    options: CONTACTS.flatMap((contact) => (contact.topic ? [contact.topic] : [])),
    placeholder: "Choose a topic",
    required: true,
  },
  {
    name: "message",
    label: "Message",
    type: "textarea",
    required: true,
    rows: 6,
    placeholder: "How can we help?",
  },
]

export function ContactSplitForm({
  title = "Talk to the team.",
  description = "Choose a topic or write to someone directly. We answer in English, Swedish and German.",
  details = DEFAULT_DETAILS,
  people = CONTACTS,
  fields = CONTACT_FIELDS,
  submitLabel = "Send message",
  note,
  success,
  onSubmit,
  initialStatus,
  id,
  className,
}: ContactSplitFormProps) {
  const titleId = React.useId()
  const formRef = React.useRef<HTMLDivElement>(null)
  const subject = fields.find((field) => field.name === "topic")
  const first = subject?.defaultValue ?? ""
  const [topic, setTopic] = React.useState(first)
  const [sent, setSent] = React.useState<{ message: string; time: string } | null>(null)
  const [locked, setLocked] = React.useState(initialStatus === "success" || initialStatus === "submitting")
  const reader = people.find((person) => person.topic && person.topic === topic)
  const recipient = reader && profile(reader)
  const recipientName = recipient?.name.split(" ")[0] ?? "the team"
  const preview = !onSubmit
  const choose = (value: string) => {
    const root = formRef.current
    if (!root || locked) return
    if (subject?.type === "choice") {
      const radio = Array.from(root.querySelectorAll<HTMLInputElement>('input[type=radio][name="topic"]')).find(
        (item) => item.value === value
      )
      radio?.click()
      return
    }
    const select = root.querySelector<HTMLSelectElement>('select[name="topic"]')
    if (!select || select.disabled) return
    select.value = value
    select.dispatchEvent(new Event("change", { bubbles: true }))
  }

  const send = async (data: FormData) => {
    setLocked(true)
    try {
      if (onSubmit) await onSubmit(data)
      else await new Promise((resolve) => setTimeout(resolve, 900))
      setSent({
        message: String(data.get("message") ?? "").trim(),
        time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
      })
    } catch (error) {
      setLocked(false)
      throw error
    }
  }
  const done = success ?? {
    title: preview ? "Message preview" : recipient ? `Sent to ${recipient.name}.` : "Thanks, we have it.",
    description: (
      <>
        {preview
          ? "Your message stayed on this page. Nothing was sent."
          : "We’ll reply by email within one working day."}
        {sent?.message && (
          <span className="mt-6 block rounded-2xl border border-(--mkt-line) bg-(--mkt-frame) p-4 text-base">
            <span className="flex flex-wrap items-center gap-2.5 text-sm">
              {recipient && <Portrait person={recipient} size="sm" />}
              <span className="font-medium text-(--mkt-ink)">To {recipient?.name ?? "the team"}</span>
              <span className="ms-auto tabular-nums">{sent.time}</span>
            </span>
            <span className="mt-3 line-clamp-4 whitespace-pre-wrap text-(--mkt-ink)">{sent.message}</span>
          </span>
        )}
      </>
    ),
  }

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="mx-auto grid max-w-[40rem] min-w-0 gap-y-7 lg:max-w-none lg:grid-cols-[minmax(0,0.84fr)_minmax(0,1.16fr)] lg:gap-x-[clamp(3rem,7vw,6.5rem)] lg:gap-y-12">
          <div className="lg:pt-4">
            <SectionHeading titleId={titleId} title={title} description={description} />
            {people.length > 0 && (
              <ul
                aria-label="Who reads the messages"
                className="m-0 mt-6 flex list-none flex-wrap gap-2.5 p-0 sm:mt-9 lg:grid lg:gap-1"
              >
                {people.map((contact) => {
                  const person = profile(contact)
                  const chosen = contact === reader
                  const canSelect =
                    (subject?.type === "choice" || subject?.type === "select") &&
                    contact.topic &&
                    subject.options?.includes(contact.topic)
                  return (
                    <li key={person.name}>
                      <button
                        type="button"
                        aria-label={`${person.name}, ${contact.answers}`}
                        aria-pressed={canSelect ? chosen : undefined}
                        disabled={!canSelect || locked}
                        title={`${person.name} · ${contact.answers}`}
                        onClick={() => contact.topic && choose(contact.topic)}
                        className={cn(
                          "group/person flex min-h-12 w-full items-center gap-3.5 rounded-full text-start outline-offset-2 focus-visible:[outline:var(--hui-focus-ring)] enabled:cursor-pointer motion-safe:transition-colors lg:rounded-[18px] lg:px-3 lg:py-2.5",
                          chosen ? "bg-(--mkt-accent-wash)" : "enabled:hover:bg-(--mkt-wash)"
                        )}
                      >
                        <Portrait
                          person={person}
                          className={cn(
                            "size-11",
                            chosen && "ring-2 ring-(--mkt-accent) ring-offset-2 ring-offset-(--mkt-paper)"
                          )}
                        />
                        <span aria-hidden="true" className="hidden min-w-0 flex-1 lg:block">
                          <span className="block font-medium tracking-[-0.012em]">{person.name}</span>
                          <span className="block text-[0.9375rem] leading-6 text-(--mkt-ink-soft)">
                            {contact.answers}
                          </span>
                        </span>
                        {canSelect &&
                          (chosen ? (
                            <Check
                              aria-hidden="true"
                              className="me-2 hidden size-5 text-(--mkt-accent-ink) lg:block"
                              strokeWidth={2}
                            />
                          ) : (
                            <ArrowRight
                              aria-hidden="true"
                              className="me-2 hidden size-4 text-(--mkt-ink-soft) opacity-0 motion-safe:transition-opacity group-hover/person:opacity-100 group-focus-visible/person:opacity-100 lg:block"
                              strokeWidth={1.75}
                            />
                          ))}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>

          <div
            ref={formRef}
            onChange={(event) => {
              const input = event.target as HTMLInputElement
              if (input.name === "topic") setTopic(input.value)
            }}
            className="relative self-start overflow-hidden rounded-[24px] border border-(--mkt-line) bg-(--mkt-frame) shadow-[0_2px_3px_#0a245505,0_15px_40px_-20px_#0a245519] [--hui-control-height-lg:2.875rem]"
          >
            <div
              aria-hidden="true"
              className="h-1.5 bg-[repeating-linear-gradient(-50deg,#2c5bed_0px_15px,transparent_15px_32px,#ed5334_32px_47px,transparent_47px_64px)]"
            />
            <div className="p-4 pt-5 sm:p-8 xl:p-10">
              {people.length > 0 && (
                <div className="mb-6 flex min-h-11 items-center gap-3 border-b border-(--mkt-line) pb-5 sm:mb-8 sm:gap-4 sm:pb-7">
                  <span
                    aria-hidden="true"
                    className="grid size-11 shrink-0 place-items-center rounded-full bg-(--mkt-accent-wash) text-(--mkt-accent-ink)"
                  >
                    <Send className="size-5" strokeWidth={1.75} />
                  </span>
                  <div className="min-w-0 flex-1" aria-live="polite">
                    <p
                      key={recipientName}
                      className="mkt-swap m-0 text-[1.125rem] leading-6 font-medium tracking-[-0.02em] text-pretty sm:text-xl"
                    >
                      {recipient ? `To ${recipient.name}` : "New message"}
                    </p>
                    <p className="mkt-meta mt-0.5 text-pretty">
                      {reader?.answers ?? "Choose who reads your message."}
                    </p>
                  </div>
                  {recipient && (
                    <Portrait key={recipient.name} person={recipient} className="mkt-swap size-9 sm:size-11" />
                  )}
                </div>
              )}
              <MarketingForm
                fields={fields}
                submitLabel={submitLabel}
                note={
                  note ??
                  (preview
                    ? "Preview only. Your message stays here."
                    : `${recipient ? recipientName + " replies" : "We reply"} within one working day.`)
                }
                success={done}
                onSubmit={send}
                onReset={() => {
                  setTopic(first)
                  setSent(null)
                  setLocked(false)
                }}
                initialStatus={initialStatus}
                className="[&_form]:gap-y-6"
              />
            </div>
          </div>

          {details.length > 0 && (
            <dl className="m-0 flex flex-wrap gap-x-14 gap-y-5 border-t border-(--mkt-line) pt-6 sm:justify-between sm:gap-6 lg:col-span-2 lg:justify-start lg:gap-x-24 lg:pt-9">
              {details.map((detail) => {
                const link = !Array.isArray(detail.value) ? detail.value : undefined
                const Icon = link?.href.startsWith("mailto:")
                  ? Mail
                  : link?.href.startsWith("tel:")
                    ? Phone
                    : !link
                      ? MapPin
                      : ArrowRight
                return (
                  <div key={detail.label} className="min-w-0">
                    <dt className="mkt-meta relative flex items-center gap-2">
                      <Icon className="size-4 shrink-0" aria-hidden="true" strokeWidth={1.65} />
                      {detail.label}
                    </dt>
                    <dd className="m-0 mt-1.5 text-base leading-snug [overflow-wrap:anywhere]">
                      {Array.isArray(detail.value) ? (
                        detail.value.map((line) => (
                          <span key={line} className="block">
                            {line}
                          </span>
                        ))
                      ) : (
                        <a
                          className="mkt-link"
                          data-underline=""
                          data-touch=""
                          href={detail.value.href}
                          target={detail.value.external ? "_blank" : undefined}
                          rel={detail.value.external ? "noopener noreferrer" : undefined}
                        >
                          {detail.value.label}
                          {detail.value.external && <span className="sr-only"> (opens in a new tab)</span>}
                        </a>
                      )}
                    </dd>
                  </div>
                )
              })}
            </dl>
          )}
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { ContactDetail, ContactPerson, ContactSplitFormProps }
