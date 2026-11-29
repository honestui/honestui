"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { FerrowLogo } from "@/registry/default/marketing/foundation/example-brands"
import { MobileMenu } from "@/registry/default/marketing/foundation/mobile-menu"
import { MarketingContainer } from "@/registry/default/marketing/foundation/section"
import type { MarketingLink } from "@/registry/default/marketing/foundation/types"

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

/** A prominent wordmark, very few links, and a menu with room to breathe. */
export function NavigationEditorial({
  logo = <FerrowLogo className="text-[1.625rem]" />,
  homeHref = "/",
  links = DEFAULT_LINKS,
  contact = { label: "Start a project", href: "#contact" },
  menuLinks = DEFAULT_MENU,
  email = "hello@ferrow.example",
  address = "Rua do Almada 412, Porto",
  id,
  className,
}: NavigationEditorialProps) {
  const linkClass =
    "mkt-link inline-flex h-11 items-center text-[0.9375rem] leading-6 tracking-[-0.008em]"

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
        <a href={homeHref} className="mkt-link inline-flex justify-self-start lg:col-span-8" data-touch="">
          {logo}
        </a>
        <div className="flex items-center justify-between gap-7 lg:col-span-4 lg:ps-4">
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
              <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-t-[0.5px] border-(--mkt-line-strong) pt-5">
                <a
                  href={`mailto:${email}`}
                  className="mkt-link py-2 text-[1.125rem] leading-7 tracking-[-0.016em] [overflow-wrap:anywhere]"
                  data-underline=""
                >
                  {email}
                </a>
                <p className="mkt-meta">{address}</p>
              </div>
            }
          />
        </div>
      </MarketingContainer>
    </header>
  )
}

export type { NavigationEditorialProps }
