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
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingLink } from "@/registry/default/marketing/foundation/types"

interface ContactDetail {
  label: string
  /** A link, or plain lines of text. */
  value: MarketingLink | string[]
}

interface ContactSplitFormProps {
  title?: React.ReactNode
  description?: React.ReactNode
  details?: ContactDetail[]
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
    options: ["Using Recto", "Billing", "Security and data", "Something else"],
    required: true,
  },
  {
    name: "message",
    label: "Message",
    type: "textarea",
    description: "If something went wrong, tell us what you expected to happen.",
    required: true,
    rows: 5,
  },
]

/** An introduction and real contact details beside a form that finishes well. */
export function ContactSplitForm({
  title = "Write to a person.",
  description = "Your message goes to the five of us who build Recto. We answer in English, Swedish and German.",
  details = DEFAULT_DETAILS,
  fields = DEFAULT_FIELDS,
  submitLabel = "Send message",
  note = "We reply within one working day.",
  success = {
    title: "Thanks, we have it.",
    description: "One of us will reply by email within one working day.",
  },
  onSubmit,
  initialStatus,
  id,
  className,
}: ContactSplitFormProps) {
  const titleId = React.useId()

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="grid gap-x-(--mkt-column-gap) gap-y-11 lg:grid-cols-12">
          <div className="flex flex-col lg:col-span-5 lg:pe-12">
            <SectionHeading titleId={titleId} title={title} description={description} />
            <dl className="m-0 mt-9 lg:mt-auto lg:pt-14">
              {details.map((detail) => (
                <div
                  key={detail.label}
                  className="grid grid-cols-[5.5rem_1fr] items-baseline border-t-[0.5px] border-(--mkt-line-strong) py-3"
                >
                  <dt className="mkt-meta">{detail.label}</dt>
                  <dd className="m-0 text-[0.9375rem] leading-6 tracking-[-0.008em] text-(--mkt-ink) [overflow-wrap:anywhere]">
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
          <div className="lg:col-span-7">
            <div className="rounded-(--mkt-radius-panel) bg-(--mkt-frame) p-5 shadow-[0_0_0_0.5px_var(--mkt-line-strong)] sm:p-9 lg:p-11">
              <MarketingForm
                fields={fields}
                submitLabel={submitLabel}
                note={note}
                success={success}
                onSubmit={onSubmit}
                initialStatus={initialStatus}
              />
            </div>
          </div>
        </div>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { ContactDetail, ContactSplitFormProps }
