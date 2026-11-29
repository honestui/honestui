"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { TextLink } from "@/registry/default/marketing/foundation/action-group"
import { RectoLogo } from "@/registry/default/marketing/foundation/example-brands"
import { MobileMenu } from "@/registry/default/marketing/foundation/mobile-menu"
import { MarketingContainer } from "@/registry/default/marketing/foundation/section"
import type {
  MarketingAction,
  MarketingLink,
} from "@/registry/default/marketing/foundation/types"
import { Button } from "@/registry/default/ui/button"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/registry/default/ui/navigation-menu"

interface NavigationProductMenu {
  label: string
  groups: { label: string; links: (MarketingLink & { description: string })[] }[]
  /** One line under the columns. */
  note?: { text: string; link: MarketingLink }
}

interface NavigationProductProps {
  logo?: React.ReactNode
  homeHref?: string
  menu?: NavigationProductMenu
  links?: MarketingLink[]
  logIn?: MarketingLink
  action?: MarketingAction
  /** Keeps the bar at the top while the page scrolls. */
  sticky?: boolean
  /** An anchor for links within the page. */
  id?: string
  className?: string
}

const DEFAULT_MENU: NavigationProductMenu = {
  label: "Product",
  groups: [
    {
      label: "Write and review",
      links: [
        { label: "Documents", href: "#documents", description: "Draft, comment and track changes" },
        { label: "Versions", href: "#versions", description: "Compare any two, word by word" },
        { label: "Search", href: "#search", description: "Find the sentence, not the file" },
      ],
    },
    {
      label: "Decide and publish",
      links: [
        { label: "Approvals", href: "#approvals", description: "Ask, answer and lock a version" },
        { label: "Schedules", href: "#schedules", description: "Plan who reads when" },
        { label: "Audit record", href: "#audit", description: "Who approved what, and when" },
      ],
    },
  ],
  note: {
    text: "New in November: reviewers can approve from email.",
    link: { label: "See what changed", href: "#changelog" },
  },
}

const DEFAULT_LINKS: MarketingLink[] = [
  { label: "Customers", href: "#customers" },
  { label: "Pricing", href: "#pricing" },
  { label: "Guides", href: "#guides" },
]

const triggerClass = "min-h-9 px-3 [font-size:0.875rem] [font-weight:450]"

/** Wordmark, a few links, one menu worth opening, and one thing to do. */
export function NavigationProduct({
  logo = <RectoLogo />,
  homeHref = "/",
  menu = DEFAULT_MENU,
  links = DEFAULT_LINKS,
  logIn = { label: "Log in", href: "#login" },
  action = { label: "Start free", href: "#start" },
  sticky = false,
  id,
  className,
}: NavigationProductProps) {
  return (
    <header
      data-slot="marketing-navigation"
      id={id}
      className={cn(
        "z-40 w-full bg-(--mkt-paper) text-(--mkt-ink)",
        sticky && "sticky top-0",
        className
      )}
    >
      <MarketingContainer className="flex h-16 items-center gap-6 lg:grid lg:h-18 lg:grid-cols-[1fr_auto_1fr]">
        <a href={homeHref} className="mkt-link inline-flex justify-self-start" data-touch="">
          {logo}
        </a>

        <NavigationMenu className="hidden lg:block" aria-label="Main">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger className={triggerClass}>{menu.label}</NavigationMenuTrigger>
              <NavigationMenuContent className="p-0 sm:w-[41rem]">
                <div className="grid grid-cols-2 gap-x-4 p-4">
                  {menu.groups.map((group) => (
                    <div key={group.label}>
                      <p className="m-0 px-3 pt-1.5 pb-2 text-[0.8125rem] leading-5 text-(--mkt-ink-soft)">
                        {group.label}
                      </p>
                      <ul className="m-0 grid list-none gap-0.5 p-0">
                        {group.links.map((link) => (
                          <li key={link.label}>
                            <NavigationMenuLink href={link.href} className="gap-0 px-3 py-2.5">
                              <span className="text-[0.9375rem] leading-6 tracking-[-0.008em] [font-weight:500]">
                                {link.label}
                              </span>
                              <span className="text-[0.8125rem] leading-5 text-(--mkt-ink-soft)">
                                {link.description}
                              </span>
                            </NavigationMenuLink>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                {menu.note && (
                  <div className="flex items-center justify-between gap-6 border-t-[0.5px] border-(--mkt-line-strong) px-7 py-3.5">
                    <p className="m-0 text-[0.8125rem] leading-5 text-(--mkt-ink-soft)">
                      {menu.note.text}
                    </p>
                    <TextLink link={menu.note.link} className="text-[0.8125rem]" />
                  </div>
                )}
              </NavigationMenuContent>
            </NavigationMenuItem>
            {links.map((link) => (
              <NavigationMenuItem key={link.label}>
                <NavigationMenuLink variant="trigger" href={link.href} className={triggerClass}>
                  {link.label}
                </NavigationMenuLink>
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>

        <div className="ms-auto flex items-center gap-1.5 justify-self-end">
          <Button
            variant="ghost"
            className="hidden [font-size:0.875rem] sm:inline-flex"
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
          <div className="-me-3 lg:hidden">
            <MobileMenu
              logo={logo}
              homeHref={homeHref}
              groups={[...menu.groups, { label: "More", links }]}
              actions={[action, logIn]}
            />
          </div>
        </div>
      </MarketingContainer>
    </header>
  )
}

export type { NavigationProductMenu, NavigationProductProps }
