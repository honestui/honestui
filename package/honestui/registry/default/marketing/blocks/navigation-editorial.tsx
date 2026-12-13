"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { FerrowLogo } from "@/registry/default/marketing/foundation/example-brands"
import { MobileMenu } from "@/registry/default/marketing/foundation/mobile-menu"
import { MarketingContainer } from "@/registry/default/marketing/foundation/section"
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
  label: "Casa da Vila, Évora",
  href: "#work",
  image: {
    src: "/marketing/courtyard.webp",
    alt: "",
    position: "40% 55%",
  },
}

/** The minute, in the studio's time zone. Null on the server, so nothing mismatches. */
function useStudioTime(timeZone: string) {
  const subscribe = React.useCallback((notify: () => void) => {
    const timer = window.setInterval(notify, 15_000)
    return () => window.clearInterval(timer)
  }, [])
  const read = React.useCallback(() => {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date())
    const hour = parts.find((part) => part.type === "hour")?.value ?? "00"
    const minute = parts.find((part) => part.type === "minute")?.value ?? "00"
    return `${hour}:${minute}`
  }, [timeZone])
  return React.useSyncExternalStore(subscribe, read, () => null)
}

function StudioClock({
  city,
  timeZone,
  hours,
  className,
}: {
  city: string
  timeZone: string
  hours: [number, number]
  className?: string
}) {
  const time = useStudioTime(timeZone)
  const hour = time ? Number(time.slice(0, 2)) : null
  const open = hour !== null && hour >= hours[0] && hour < hours[1]
  return (
    <p className={cn("mkt-meta m-0 tabular-nums whitespace-nowrap", className)}>
      {city}{" "}
      <span className="text-(--mkt-ink)">
        {/* Reserves the width before the time arrives. */}
        {time ?? <span className="invisible">00:00</span>}
      </span>
      {time && (
        <span>
          {" "}
          · {open ? "in the studio" : "back at " + String(hours[0]).padStart(2, "0") + ":00"}
        </span>
      )}
    </p>
  )
}

/**
 * A prominent wordmark, very few links, and a menu with room to breathe. The
 * bar keeps the studio's local time, and the open menu leads with the latest work.
 */
export function NavigationEditorial({
  logo = <FerrowLogo className="text-[1.625rem]" />,
  homeHref = "/",
  links = DEFAULT_LINKS,
  contact = { label: "Start a project", href: "#contact" },
  menuLinks = DEFAULT_MENU,
  email = "hello@ferrow.example",
  address,
  city = "Porto",
  timeZone = "Europe/Lisbon",
  hours = [9, 19],
  latest = DEFAULT_LATEST,
  id,
  className,
}: NavigationEditorialProps) {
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
        className="flex h-16 items-center justify-between gap-6 lg:grid lg:h-22 lg:grid-cols-12 lg:gap-x-(--mkt-column-gap)"
      >
        <div className="flex items-center gap-10 lg:col-span-6 xl:col-span-8">
          <a href={homeHref} className="mkt-link inline-flex justify-self-start" data-touch="">
            {logo}
          </a>
          <StudioClock
            city={city}
            timeZone={timeZone}
            hours={hours}
            className="hidden translate-y-px md:block"
          />
        </div>
        <div className="flex items-center justify-between gap-7 lg:col-span-6 xl:col-span-4 xl:ps-4">
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="m-0 flex list-none gap-7 p-0">
              {links.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className={linkClass} data-tone="soft">
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a href={contact.href} className={linkClass} data-underline="">
                  {contact.label}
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
                  "-me-2 cursor-pointer border-0 bg-transparent px-2 text-(--mkt-ink) [font-weight:500]"
                )}
              >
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
                    <span className="relative block aspect-4/3 w-28 shrink-0 overflow-hidden rounded-[10px] bg-(--mkt-wash) sm:w-40 lg:w-full lg:rounded-(--mkt-radius-panel)">
                      <img
                        src={latest.image.src}
                        alt={latest.image.alt}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 size-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-(--mkt-ease) group-hover/latest:scale-[1.04]"
                        style={
                          latest.image.position
                            ? { objectPosition: latest.image.position }
                            : undefined
                        }
                      />
                    </span>
                    <span className="min-w-0 lg:flex lg:items-baseline lg:justify-between lg:gap-6">
                      <span className="block">
                        <span className="mkt-meta block">Latest work</span>
                        <span className="mt-0.5 block text-[1.125rem] leading-7 tracking-[-0.016em] [font-weight:500] underline decoration-transparent underline-offset-4 motion-safe:transition-[text-decoration-color] motion-safe:duration-200 motion-safe:ease-(--mkt-ease) group-hover/latest:decoration-(--mkt-ink-soft)">
                          {latest.label}
                        </span>
                      </span>
                      {latest.note && (
                        <span className="mkt-meta block lg:text-end">{latest.note}</span>
                      )}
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
                    <StudioClock city={city} timeZone={timeZone} hours={hours} />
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
