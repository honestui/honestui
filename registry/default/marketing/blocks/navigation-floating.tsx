"use client"

import * as React from "react"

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

/** A compact bar that stays clear of the edges and lifts slightly on scroll. */
export function NavigationFloating({
  logo = <RectoLogo />,
  homeHref = "/",
  links = DEFAULT_LINKS,
  logIn = { label: "Log in", href: "#login" },
  action = { label: "Start free", href: "#start" },
  id,
  className,
}: NavigationFloatingProps) {
  const scrolled = useScrolled()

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
            "pointer-events-auto mx-auto flex h-14 max-w-[54rem] items-center gap-4 rounded-[calc(var(--mkt-radius-control)+8px)] bg-(--mkt-frame) ps-4 pe-1 transition-shadow duration-300 motion-reduce:transition-none lg:pe-2",
            scrolled
              ? "shadow-[0_0_0_0.5px_var(--mkt-line-strong),0_1px_2px_rgb(0_0_0/0.04),0_10px_28px_-12px_rgb(0_0_0/0.22)]"
              : "shadow-[0_0_0_0.5px_var(--mkt-line-strong),0_1px_2px_rgb(0_0_0/0.03)]"
          )}
        >
          <a href={homeHref} className="mkt-link inline-flex" data-touch="">
            {logo}
          </a>
          <nav aria-label="Main" className="mx-auto hidden lg:block">
            <ul className="m-0 flex list-none gap-1 p-0">
              {links.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="mkt-link inline-flex h-9 items-center rounded-(--mkt-radius-control) px-3 text-[0.875rem] leading-5 tracking-[-0.004em] text-(--mkt-ink-soft) [font-weight:450] hover:text-(--mkt-ink)"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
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
              className="[font-size:0.875rem]"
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
              />
            </div>
          </div>
        </div>
      </MarketingContainer>
    </header>
  )
}

export type { NavigationFloatingProps }
