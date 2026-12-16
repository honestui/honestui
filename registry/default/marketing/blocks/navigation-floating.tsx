"use client"

import * as React from "react"
import { ArrowRight as ArrowRightIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { RectoLogo } from "@/registry/default/marketing/foundation/example-brands"
import { MobileMenu } from "@/registry/default/marketing/foundation/mobile-menu"
import { MarketingContainer } from "@/registry/default/marketing/foundation/section"
import type { MarketingAction, MarketingLink } from "@/registry/default/marketing/foundation/types"
import { Button } from "@/registry/default/ui/button"

interface NavigationFloatingProps {
  logo?: React.ReactNode
  homeHref?: string
  links?: MarketingLink[]
  logIn?: MarketingLink
  action?: MarketingAction
  /** Pin the highlight to one href. Otherwise it follows links to sections on this page. */
  current?: string
  /** One line of news at the foot of the phone menu. Empty by default. */
  note?: { text: string; link: MarketingLink } | null
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_LINKS: MarketingLink[] = [
  { label: "Product", href: "#product" },
  { label: "Customers", href: "#customers" },
  { label: "Pricing", href: "#pricing" },
  { label: "Guides", href: "#guides" },
]

/** True once the page has moved. Read in one place, so the bar never resizes. */
function useScrolled(offset = 12) {
  return React.useSyncExternalStore(
    (notify) => {
      window.addEventListener("scroll", notify, { passive: true })
      return () => window.removeEventListener("scroll", notify)
    },
    () => window.scrollY > offset,
    () => false
  )
}

/** Use the content below the bar as the reading position, even for short sections. */
function useCurrentSection(links: MarketingLink[], current?: string) {
  const [active, setActive] = React.useState<string>()
  React.useEffect(() => {
    if (current !== undefined) return
    const sections = links.flatMap(({ href }) => {
      const node = href.startsWith("#") && document.getElementById(href.slice(1))
      return node ? [{ href, node }] : []
    })
    let frame = 0
    const update = () => {
      frame = 0
      const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1
      const line = Math.min(180, window.innerHeight * 0.28)
      let next: string | undefined
      for (const { href, node } of sections) {
        const rect = node.getBoundingClientRect()
        if (rect.height && (rect.top <= line || (bottom && rect.top < innerHeight))) next = href
      }
      setActive(next)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    schedule()
    if (!sections.length) return () => cancelAnimationFrame(frame)
    const observer = new ResizeObserver(schedule)
    for (const { node } of sections) observer.observe(node)
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [current, links])
  return current ?? active
}

type Pill = { left: number; width: number; visible: boolean; slide: boolean }

/**
 * One flat highlight behind the links that glides to whichever link is
 * pointed at or focused, instead of each link lighting up on its own.
 */
function useGlidingPill(listRef: React.RefObject<HTMLUListElement | null>, current?: string) {
  const [pill, setPill] = React.useState<Pill | null>(null)

  const place = React.useCallback((link: HTMLElement | null | undefined, visible = true) => {
    if (!link) {
      setPill((previous) => (previous ? { ...previous, visible: false, slide: false } : previous))
      return
    }
    setPill((previous) => ({
      left: link.offsetLeft,
      width: link.offsetWidth,
      visible,
      slide: Boolean(previous?.visible),
    }))
  }, [])

  const rest = React.useCallback(() => {
    const list = listRef.current
    const home = current ? list?.querySelector<HTMLElement>(`a[href="${CSS.escape(current)}"]`) : null
    place(home)
  }, [listRef, current, place])

  // The current link holds the highlight from the start, and after resizes.
  React.useEffect(() => {
    const list = listRef.current
    if (!list) return
    rest()
    const observer = new ResizeObserver(() => rest())
    observer.observe(list)
    return () => observer.disconnect()
  }, [listRef, rest])

  return { pill, place, rest }
}

/**
 * A compact bar that stays clear of the edges. On scroll it narrows a little
 * and lifts, and one highlight glides between its links.
 */
export function NavigationFloating({
  logo = <RectoLogo />,
  homeHref = "/",
  links = DEFAULT_LINKS,
  logIn = { label: "Log in", href: "#login" },
  action = { label: "Start free", href: "#start" },
  current,
  note = null,
  id,
  className,
}: NavigationFloatingProps) {
  const scrolled = useScrolled()
  const listRef = React.useRef<HTMLUListElement>(null)
  const section = useCurrentSection(links, current)
  const { pill, place, rest } = useGlidingPill(listRef, section)

  return (
    <header
      data-slot="marketing-navigation"
      id={id}
      className={cn("pointer-events-none sticky top-0 z-40 w-full pt-3 text-(--mkt-ink) md:pt-5", className)}
    >
      <MarketingContainer>
        <div
          className={cn(
            "pointer-events-auto mx-auto flex h-[3.75rem] items-center gap-1 rounded-full border border-solid bg-[color-mix(in_oklch,var(--mkt-frame)_90%,transparent)] ps-4 pe-1 backdrop-blur-xl transition-[box-shadow,border-color,max-width] duration-500 ease-(--mkt-ease) motion-reduce:transition-none min-[380px]:gap-4 min-[380px]:ps-5 lg:h-[4.125rem] lg:pe-3 lg:ps-6",
            // The rim picks up a shadow as content passes behind the bar.
            scrolled
              ? "max-w-[52rem] border-(--mkt-line) shadow-[0_6px_24px_#0e1e4221,0_20px_50px_-12px_#0e1e421a]"
              : "max-w-[59rem] border-(--mkt-line) shadow-[0_2px_4px_#06132f08,0_8px_24px_-8px_#06132f14]"
          )}
        >
          <a href={homeHref} className="mkt-link inline-flex" data-touch="">
            {logo}
          </a>
          <nav aria-label="Main" className="mx-auto hidden lg:block">
            <ul
              ref={listRef}
              className="relative m-0 flex list-none gap-1 p-0"
              onPointerLeave={rest}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) rest()
              }}
            >
              {pill && (
                <li
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-y-0 rounded-full bg-(--mkt-wash) motion-reduce:transition-none",
                    pill.slide
                      ? "transition-[left,width,opacity] duration-300 ease-(--mkt-ease)"
                      : "transition-opacity duration-200 ease-(--mkt-ease)",
                    pill.visible ? "opacity-100" : "opacity-0"
                  )}
                  style={{ left: pill.left, width: pill.width }}
                />
              )}
              {links.map((link) => {
                const isCurrent = section === link.href
                return (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      aria-current={isCurrent ? (current ? "page" : "location") : undefined}
                      target={link.external ? "_blank" : undefined}
                      rel={link.external ? "noreferrer" : undefined}
                      onPointerEnter={(event) => place(event.currentTarget)}
                      onFocus={(event) => place(event.currentTarget)}
                      className={cn(
                        "mkt-link relative inline-flex h-10 items-center rounded-full px-3.5 text-[0.9rem] leading-5 tracking-[-0.004em] [font-weight:450] hover:text-(--mkt-ink)",
                        isCurrent ? "text-(--mkt-ink)" : "text-(--mkt-ink-soft)"
                      )}
                    >
                      {link.label}
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>
          <div className="ms-auto flex items-center gap-1 lg:ms-0">
            <Button
              variant="ghost"
              className="hidden h-10 rounded-full px-4 [font-size:0.9rem] lg:inline-flex"
              render={<a href={logIn.href} />}
            >
              {logIn.label}
            </Button>
            <Button
              variant={action.variant ?? "default"}
              className="group/start h-10 gap-2 rounded-full px-4 text-[14px] max-[380px]:px-3"
              render={<a href={action.href} />}
            >
              {action.label}
              <ArrowRightIcon
                aria-hidden="true"
                className="size-4 max-lg:hidden motion-safe:transition-transform motion-safe:group-hover/start:translate-x-0.5"
              />
            </Button>
            <div className="lg:hidden">
              <MobileMenu
                logo={logo}
                homeHref={homeHref}
                groups={[{ label: "", links }]}
                actions={[action, logIn]}
                footer={
                  note && (
                    <a
                      href={note.link.href}
                      className="group/note mb-5 flex items-center justify-between gap-4 rounded-(--mkt-radius-control) bg-(--mkt-wash) px-4 py-3.5 outline-none hover:bg-[color-mix(in_oklch,var(--mkt-wash),var(--mkt-ink)_4%)] focus-visible:[outline:var(--hui-focus-ring)] motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-(--mkt-ease)"
                    >
                      <span className="min-w-0">
                        <span className="block text-[0.9375rem] leading-6 text-(--mkt-ink)">{note.text}</span>
                        <span className="mt-0.5 block text-[0.875rem] leading-5 text-(--mkt-ink-soft)">
                          {note.link.label}
                        </span>
                      </span>
                      <ArrowRightIcon
                        aria-hidden="true"
                        className="size-4 shrink-0 text-(--mkt-ink-soft) motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-(--mkt-ease) motion-safe:group-hover/note:translate-x-0.5"
                      />
                    </a>
                  )
                }
              />
            </div>
          </div>
        </div>
      </MarketingContainer>
    </header>
  )
}

export type { NavigationFloatingProps }
