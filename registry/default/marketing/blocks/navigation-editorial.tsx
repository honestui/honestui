"use client"

import * as React from "react"

import { ArrowUpRight, Menu } from "honestui/icons"
import { cn } from "@/lib/utils"
import { FerrowLogo } from "@/registry/default/marketing/foundation/example-brands"
import { MobileMenu } from "@/registry/default/marketing/foundation/mobile-menu"
import { MarketingContainer } from "@/registry/default/marketing/foundation/section"
import {
  FERROW_CLOCK,
  useStudioClock,
  type StudioClock,
} from "@/registry/default/marketing/foundation/studio-clock"
import type { MarketingImage, MarketingLink } from "@/registry/default/marketing/foundation/types"

interface NavigationEditorialProps {
  logo?: React.ReactNode
  homeHref?: string
  /** Two or three links that stay on the bar. */
  links?: MarketingLink[]
  contact?: MarketingLink
  /** Every page, set large in the full-screen menu. */
  menuLinks?: MarketingLink[]
  email?: string
  address?: string
  /** The studio's city, shown with its local time so visitors know when someone will answer. */
  city?: string
  /** An IANA time zone for the clock, such as "Europe/Lisbon". */
  timeZone?: string
  /** Studio hours in that time zone, as [opening hour, closing hour]. */
  hours?: [number, number]
  /** Days the studio opens, from Sunday (0) through Saturday (6). */
  days?: number[]
  /** The latest piece of work, shown at the foot of the open menu. Null hides it. */
  latest?: {
    label: string
    note?: string
    href: string
    image: MarketingImage
  } | null
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_LINKS: MarketingLink[] = [
  { label: "Work", href: "#work" },
  { label: "Studio", href: "#studio" },
]

const DEFAULT_MENU: MarketingLink[] = [
  { label: "Work", href: "#work" },
  { label: "Studio", href: "#studio" },
  { label: "Services", href: "#services" },
  { label: "Journal", href: "#journal" },
  { label: "Contact", href: "#contact" },
]

const DEFAULT_LATEST = {
  label: "Casa da Vila, Óbidos",
  href: "#work",
  image: {
    src: "/marketing/casa.webp",
    alt: "",
    position: "50% 50%",
  },
}

function LocalTime({ clock, className }: { clock: StudioClock; className?: string }) {
  const local = useStudioClock(clock)
  return (
    <p className={cn("mkt-meta m-0 inline-flex flex-wrap items-center gap-x-1.5 tabular-nums", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "size-2 rounded-full",
          !local ? "invisible" : local.open ? "bg-(--hui-success-9)" : "bg-[#e14e2d]"
        )}
      />
      {clock.city}{" "}
      <span className="text-(--mkt-ink)">
        {local ? <time dateTime={local.time}>{local.time}</time> : <span className="invisible">00:00</span>}
      </span>
      {local && <span>· {local.status}</span>}
    </p>
  )
}

/**
 * A prominent wordmark, very few links, and a menu with room to breathe. The
 * bar keeps the studio's local time, and the open menu leads with the latest work.
 */
export function NavigationEditorial({
  logo = <FerrowLogo className="text-[1.875rem]" />,
  homeHref = "/",
  links = DEFAULT_LINKS,
  contact = { label: "Start a project", href: "#contact" },
  menuLinks = DEFAULT_MENU,
  email = "hello@ferrow.example",
  address,
  city = FERROW_CLOCK.city,
  timeZone = FERROW_CLOCK.timeZone,
  hours = [FERROW_CLOCK.opens, FERROW_CLOCK.closes],
  days = FERROW_CLOCK.days,
  latest = DEFAULT_LATEST,
  id,
  className,
}: NavigationEditorialProps) {
  const clock = { city, timeZone, opens: hours[0], closes: hours[1], days }
  const linkClass =
    "mkt-link inline-flex h-11 items-center text-[0.9375rem] leading-6 tracking-[-0.008em] whitespace-nowrap"

  return (
    <header
      data-slot="marketing-navigation"
      id={id}
      className={cn("z-40 w-full bg-(--mkt-paper) text-(--mkt-ink)", className)}
    >
      <MarketingContainer
        size="wide"
        className="flex h-16 items-center justify-between gap-6 lg:grid lg:h-20 lg:grid-cols-[1fr_auto] lg:gap-x-7"
      >
        <div className="flex items-center gap-10 lg:gap-16">
          <a href={homeHref} className="mkt-link inline-flex justify-self-start" data-touch="">
            {logo}
          </a>
          <LocalTime clock={clock} className="hidden md:inline-flex" />
        </div>
        <div className="flex items-center justify-between gap-7 lg:gap-11">
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="m-0 flex list-none gap-7 p-0">
              {links.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className={linkClass}>
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={contact.href} className={cn(linkClass, "gap-1.5")} data-underline="">
                  {contact.label}
                  <ArrowUpRight className="size-4" strokeWidth={1.65} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </nav>
          <MobileMenu
            logo={logo}
            homeHref={homeHref}
            size="large"
            groups={[{ label: "", links: menuLinks }]}
            trigger={
              <button
                type="button"
                className={cn(
                  linkClass,
                  "cursor-pointer gap-2 rounded-full border border-(--mkt-line-strong) bg-transparent px-4 text-(--mkt-ink) [font-weight:500] hover:bg-(--mkt-wash)"
                )}
              >
                <Menu aria-hidden="true" className="size-4" strokeWidth={1.7} />
                Menu
              </button>
            }
            footer={
              <>
                {latest && (
                  <a
                    href={latest.href}
                    // On a laptop it takes the empty half beside the links, at the size of a cover.
                    className="group/latest mb-8 flex items-center gap-4 outline-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-4 sm:mb-10 lg:absolute lg:end-[max(var(--mkt-gutter),calc((100vw-var(--mkt-width-wide))/2))] lg:top-24 lg:mb-0 lg:w-[min(44vw,40rem)] lg:flex-col lg:items-stretch lg:gap-5"
                  >
                    <span className="relative block aspect-4/3 max-h-[55svh] w-28 shrink-0 overflow-hidden rounded-[10px] bg-(--mkt-wash) sm:w-40 lg:w-full lg:rounded-(--mkt-radius-panel)">
                      <img
                        src={latest.image.src}
                        alt={latest.image.alt}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 size-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-(--mkt-ease) group-hover/latest:scale-[1.04]"
                        style={latest.image.position ? { objectPosition: latest.image.position } : undefined}
                      />
                    </span>
                    <span className="min-w-0 lg:flex lg:items-baseline lg:justify-between lg:gap-6">
                      <span className="block">
                        <span className="mkt-meta block">Latest work</span>
                        <span className="mt-0.5 block text-[1.125rem] leading-7 tracking-[-0.016em] [font-weight:500] underline decoration-transparent underline-offset-4 motion-safe:transition-[text-decoration-color] motion-safe:duration-200 motion-safe:ease-(--mkt-ease) group-hover/latest:decoration-(--mkt-ink-soft)">
                          {latest.label}
                        </span>
                      </span>
                      {latest.note && <span className="mkt-meta block lg:text-end">{latest.note}</span>}
                    </span>
                  </a>
                )}
                <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-t border-(--mkt-line) pt-5">
                  <a
                    href={`mailto:${email}`}
                    className="mkt-link py-2 text-[1.125rem] leading-7 tracking-[-0.016em] [overflow-wrap:anywhere]"
                    data-underline=""
                  >
                    {email}
                  </a>
                  <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
                    {address && <p className="mkt-meta">{address}</p>}
                    <LocalTime clock={clock} />
                  </div>
                </div>
              </>
            }
          />
        </div>
      </MarketingContainer>
    </header>
  )
}

export type { NavigationEditorialProps }
