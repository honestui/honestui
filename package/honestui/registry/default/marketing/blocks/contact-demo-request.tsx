import * as React from "react"

import {
  MarketingForm,
  type FormStatus,
  type MarketingField,
} from "@/registry/default/marketing/foundation/marketing-form"
import { PersonAttribution } from "@/registry/default/marketing/foundation/person"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type { MarketingPerson } from "@/registry/default/marketing/foundation/types"

interface ContactDemoRequestProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** What the demo covers, then what happens after the form. */
  steps?: { title: string; description: string }[]
  stepsLabel?: string
  host?: MarketingPerson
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

const DEFAULT_STEPS = [
  {
    title: "You pick a time today",
    description: "We reply with three slots, usually within two hours.",
  },
  {
    title: "We use your document",
    description: "Send one over and we run a real approval with it. Thirty minutes.",
  },
  {
    title: "You keep the workspace",
    description: "It stays open for 14 days with everything we set up.",
  },
]

const DEFAULT_FIELDS: MarketingField[] = [
  { name: "name", label: "Name", autoComplete: "name", required: true },
  { name: "email", label: "Work email", type: "email", autoComplete: "email", required: true },
  {
    name: "size",
    label: "How many people approve documents?",
    type: "choice",
    options: ["1 to 10", "11 to 50", "51 to 200", "More"],
    required: true,
  },
  {
    name: "goal",
    label: "What should we cover?",
    type: "textarea",
    rows: 3,
    description: "A sentence is plenty.",
  },
]

/** A short form, and an honest account of what happens after it. */
export function ContactDemoRequest({
  title = "See it with your own document.",
  description = "A half-hour call with someone who knows the product, and no slides.",
  steps = DEFAULT_STEPS,
  stepsLabel = "What happens next",
  host = { name: "Lena Hoff", role: "You will speak with Lena, in Stockholm" },
  fields = DEFAULT_FIELDS,
  submitLabel = "Request a demo",
  note = "We only use this to arrange the call.",
  success = {
    title: "Request received.",
    description: "Lena will email you three times to choose from, usually within two hours.",
  },
  onSubmit,
  initialStatus,
  id,
  className,
}: ContactDemoRequestProps) {
  const titleId = React.useId()

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <div className="grid gap-2 rounded-(--mkt-radius-panel) bg-(--mkt-wash) p-2 lg:grid-cols-12">
          <div className="flex flex-col gap-y-10 p-5 sm:p-9 lg:col-span-6 lg:p-12">
            <SectionHeading titleId={titleId} title={title} description={description} />
            <div className="lg:mt-auto">
              <p className="mkt-meta">{stepsLabel}</p>
              <ol className="m-0 mt-2 list-none p-0">
                {steps.map((step, index) => (
                  <li
                    key={step.title}
                    className="grid grid-cols-[2rem_1fr] border-b-[0.5px] border-(--mkt-line-strong) py-4 last:border-b-0"
                  >
                    <span className="text-[0.9375rem] leading-6 text-(--mkt-ink-soft) tabular-nums">
                      {index + 1}
                    </span>
                    <span>
                      <span className="block text-[1rem] leading-6 tracking-[-0.012em] text-(--mkt-ink) [font-weight:500]">
                        {step.title}
                      </span>
                      <span className="mkt-body block [font-size:0.9375rem]">
                        {step.description}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            {host && <PersonAttribution person={host} className="[&_[data-slot=portrait]]:bg-(--mkt-frame)" />}
          </div>
          <div className="flex flex-col rounded-[calc(var(--mkt-radius-panel)-0.5rem)] bg-(--mkt-frame) p-5 shadow-[0_0_0_0.5px_var(--mkt-line-strong)] sm:p-9 lg:col-span-6 lg:justify-center lg:p-12">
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
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { ContactDemoRequestProps }
