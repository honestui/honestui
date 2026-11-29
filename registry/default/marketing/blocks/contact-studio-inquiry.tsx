import * as React from "react"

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
    description: "Where it is, who comes, and what should be different in a year.",
    required: true,
  },
  { name: "name", label: "Your name", autoComplete: "name", required: true, half: true },
  {
    name: "email",
    label: "Email",
    type: "email",
    autoComplete: "email",
    required: true,
    half: true,
  },
]

/** A project brief, asked for in the order people think about one. */
export function ContactStudioInquiry({
  title = "Start with the place.",
  description = "A few lines are enough. We read every inquiry and say so when we are not the right studio.",
  notes = DEFAULT_NOTES,
  fields = DEFAULT_FIELDS,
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

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer size="wide">
        <MarketingHeading size="hero" id={titleId} className="-ms-[0.04em] max-w-[12em]">
          {title}
        </MarketingHeading>
        <div className="mt-[clamp(2.5rem,1.500rem+4vw,5rem)] grid gap-x-(--mkt-column-gap) gap-y-11 lg:grid-cols-12">
          <div className="lg:col-span-4 lg:pe-8">
            <p className="mkt-lead max-w-[30rem]">{description}</p>
            <dl className="m-0 mt-9 max-w-[30rem] lg:mt-14">
              {notes.map((item) => (
                <div
                  key={item.label}
                  className="grid grid-cols-[7rem_1fr] items-baseline border-t-[0.5px] border-(--mkt-line-strong) py-3"
                >
                  <dt className="mkt-meta">{item.label}</dt>
                  <dd className="m-0 text-[0.9375rem] leading-6 tracking-[-0.008em] text-(--mkt-ink)">
                    {item.text}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <MarketingForm
            fields={fields}
            submitLabel={submitLabel}
            note={note}
            success={success}
            onSubmit={onSubmit}
            initialStatus={initialStatus}
            className="lg:col-span-7 lg:col-start-6 [&_form]:gap-y-8"
          />
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { ContactStudioInquiryProps }
