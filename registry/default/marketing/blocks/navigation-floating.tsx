"use client"

import * as React from "react"
import { ArrowRight as ArrowRightIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { RectoLogo } from "@/registry/default/marketing/foundation/example-brands"
import { MobileMenu } from "@/registry/default/marketing/foundation/mobile-menu"
import { MarketingContainer } from "@/registry/default/marketing/foundation/section"
import type {
  MarketingAction,
  MarketingLink,
} from "@/registry/default/marketing/foundation/types"
import { Button } from "@/registry/default/ui/button"

interface NavigationFloatingProps {
  logo?: React.ReactNode
  homeHref?: string
  links?: MarketingLink[]
  logIn?: MarketingLink
  action?: MarketingAction
  /** The href of the page being shown. Its link is marked, and the pointer's highlight rests on it. */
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
    const home = current
      ? list?.querySelector<HTMLElement>(`a[href="${CSS.escape(current)}"]`)
      : null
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
  const { pill, place, rest } = useGlidingPill(listRef, current)

  return (
    <header
      data-slot="marketing-navigation"
      id={id}
      className={cn(
        "pointer-events-none sticky top-0 z-40 w-full pt-3 text-(--mkt-ink) md:pt-5",
        className
      )}
    >
      <MarketingContainer>
        <div
          className={cn(
            "pointer-events-auto mx-auto flex h-14 items-center gap-1 min-[380px]:gap-4 rounded-(--mkt-radius-panel) border border-solid bg-(--mkt-frame) ps-2.5 pe-1 min-[380px]:ps-4 transition-[box-shadow,border-color,max-width] duration-500 ease-(--mkt-ease) motion-reduce:transition-none lg:pe-2",
            // At rest it sits on the page with a rule; once the page moves, it floats.
            scrolled
              ? "max-w-[50rem] border-transparent shadow-(--mkt-frame-shadow)"
              : "max-w-[54rem] border-(--mkt-line-strong)"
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
                    "pointer-events-none absolute inset-y-0 rounded-(--mkt-radius-control) bg-(--mkt-wash) motion-reduce:transition-none",
                    pill.slide
                      ? "transition-[left,width,opacity] duration-300 ease-(--mkt-ease)"
                      : "transition-opacity duration-200 ease-(--mkt-ease)",
                    pill.visible ? "opacity-100" : "opacity-0"
                  )}
                  style={{ left: pill.left, width: pill.width }}
                />
              )}
              {links.map((link) => {
                const isCurrent = current === link.href
                return (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      aria-current={isCurrent ? "page" : undefined}
                      onPointerEnter={(event) => place(event.currentTarget)}
                      onFocus={(event) => place(event.currentTarget)}
                      className={cn(
                        "mkt-link relative inline-flex h-9 items-center rounded-(--mkt-radius-control) px-3 text-[0.875rem] leading-5 tracking-[-0.004em] [font-weight:450] hover:text-(--mkt-ink)",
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
              className="hidden [font-size:0.875rem] lg:inline-flex"
              render={<a href={logIn.href} />}
            >
              {logIn.label}
            </Button>
            <Button
              variant={action.variant ?? "default"}
              className="max-[380px]:px-2 [font-size:0.875rem]"
              render={<a href={action.href} />}
            >
              {action.label}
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
                        <span className="block text-[0.9375rem] leading-6 text-(--mkt-ink)">
                          {note.text}
                        </span>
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
