import * as React from "react"

import { LOGOS, PEOPLE } from "@/registry/default/marketing/foundation/example-brands"
import { LogoItem } from "@/registry/default/marketing/foundation/logo-group"
import { PersonAttribution } from "@/registry/default/marketing/foundation/person"
import {
  MarketingContainer,
  MarketingSection,
} from "@/registry/default/marketing/foundation/section"
import { SectionHeading } from "@/registry/default/marketing/foundation/section-heading"
import type {
  MarketingLogo,
  MarketingPerson,
} from "@/registry/default/marketing/foundation/types"

interface GridTestimonial {
  quote: string
  person: MarketingPerson
  logo?: MarketingLogo
}

interface TestimonialsEditorialGridProps {
  title?: React.ReactNode
  description?: React.ReactNode
  /** Three. Let the lengths differ; attribution stays on one line. */
  testimonials?: GridTestimonial[]
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_TESTIMONIALS: GridTestimonial[] = [
  {
    quote:
      "The depots used to print whatever was attached to the last email. Now there is one notice, and the footer says who approved it.",
    person: PEOPLE.dario,
    logo: LOGOS.osprey,
  },
  {
    quote: "I sign things on the train. I read the change, I say yes, and that is the whole job.",
    person: PEOPLE.ted,
    logo: LOGOS.alder,
  },
  {
    quote:
      "An auditor asked for the history of one protocol. I exported it while we were still on the call, and it answered questions I had not thought of.",
    person: PEOPLE.sol,
    logo: LOGOS.fathom,
  },
]

/** Three quotations of natural length on one shared grid. */
export function TestimonialsEditorialGrid({
  title = "From people who sign things.",
  description,
  testimonials = DEFAULT_TESTIMONIALS,
  id,
  className,
}: TestimonialsEditorialGridProps) {
  const titleId = React.useId()

  return (
    <MarketingSection aria-labelledby={titleId} id={id} className={className}>
      <MarketingContainer>
        <SectionHeading titleId={titleId} title={title} description={description} />
        <ul className="m-0 mt-(--mkt-head-gap) grid list-none gap-x-(--mkt-column-gap) gap-y-2 p-0 lg:grid-cols-3">
          {testimonials.map((testimonial) => (
            <li
              key={testimonial.person.name}
              className="border-t-[0.5px] border-(--mkt-line-strong) py-8 lg:pb-0"
            >
              <figure className="m-0 flex h-full flex-col">
                {testimonial.logo && <LogoItem logo={testimonial.logo} className="h-7 self-start" />}
                <blockquote className="m-0 mt-7 mb-9 lg:mt-12 lg:mb-14">
                  <p className="m-0 max-w-[30rem] text-[1.25rem] leading-[1.45] tracking-[-0.019em] text-(--mkt-ink) [text-wrap:pretty]">
                    {testimonial.quote}
                  </p>
                </blockquote>
                <figcaption className="mt-auto">
                  <PersonAttribution person={testimonial.person} size="sm" />
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </MarketingContainer>
    </MarketingSection>
  )
}

export type { GridTestimonial, TestimonialsEditorialGridProps }
