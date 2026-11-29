"use client"

import * as React from "react"
import { Menu as MenuIcon, X as XIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/default/ui/button"
import {
  Sheet,
  SheetClose,
  SheetPopup,
  SheetTitle,
  SheetTrigger,
} from "@/registry/default/ui/sheet"

import type { MarketingAction, MarketingLinkGroup } from "./types"

import "./marketing.css"

interface MobileMenuProps {
  logo: React.ReactNode
  homeHref?: string
  groups: MarketingLinkGroup[]
  actions?: MarketingAction[]
  /** Anything below the links, such as an email address. */
  footer?: React.ReactNode
  /** `large` sets the links at display size, for menus with few of them. */
  size?: "default" | "large"
  /** Replaces the menu icon, for example with the word Menu. */
  trigger?: React.ReactElement
  className?: string
}

/**
 * A full-screen menu. The close button lands where the menu button was, focus
 * moves in and returns, and every row is at least 44 pixels tall.
 */
function MobileMenu({
  logo,
  homeHref = "/",
  groups,
  actions = [],
  footer,
  size = "default",
  trigger,
  className,
}: MobileMenuProps) {
  const [open, setOpen] = React.useState(false)
  const close = () => setOpen(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          trigger ?? (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open menu"
              className={cn("relative size-11 text-(--mkt-ink)", className)}
            />
          )
        }
      >
        {trigger ? undefined : <MenuIcon className="size-5" />}
      </SheetTrigger>
      <SheetPopup
        side="top"
        showCloseButton={false}
        className="h-[100dvh] max-h-[100dvh] gap-0 border-0 bg-(--mkt-paper) text-(--mkt-ink) shadow-none"
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <div className="mkt-container flex h-16 shrink-0 items-center justify-between" data-size={size === "large" ? "wide" : undefined}>
          <a href={homeHref} className="mkt-link inline-flex">
            {logo}
          </a>
          <SheetClose
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close menu"
                className="relative -me-3 size-11 text-(--mkt-ink)"
              />
            }
          >
            <XIcon className="size-5" />
          </SheetClose>
        </div>

        <nav
          aria-label="Menu"
          className="mkt-container grid content-start gap-8 pt-4 pb-10"
          data-size={size === "large" ? "wide" : undefined}
        >
          {groups.map((group, index) => (
            <div key={group.label || index}>
              {group.label && <p className="mkt-meta mb-1">{group.label}</p>}
              <ul className="m-0 list-none p-0">
                {group.links.map((link) => (
                  <li
                    key={link.label}
                    className={cn(
                      size === "default" &&
                        "border-b-[0.5px] border-(--mkt-line-strong) last:border-b-0"
                    )}
                  >
                    {/* A plain link, so it is announced as one. */}
                    <a
                      href={link.href}
                      onClick={close}
                      className={cn(
                        "mkt-link block",
                        size === "large"
                          ? "mkt-hero py-[0.08em] hover:text-(--mkt-ink-soft)"
                          : "py-3 text-[1.1875rem] leading-7 tracking-[-0.02em] [font-weight:500]"
                      )}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        {(actions.length > 0 || footer) && (
          <div
            className="mkt-container mt-auto pb-[max(1.5rem,env(safe-area-inset-bottom))]"
            data-size={size === "large" ? "wide" : undefined}
          >
            {footer}
            {actions.length > 0 && (
              <div className="grid gap-2.5">
                {actions.map((action, index) => (
                  <Button
                    key={action.label}
                    size="lg"
                    variant={action.variant ?? (index === 0 ? "default" : "outline")}
                    className="w-full [font-size:1rem]"
                    render={<a href={action.href} onClick={close} />}
                  >
                    {action.label}
                  </Button>
                ))}
              </div>
            )}
          </div>
        )}
      </SheetPopup>
    </Sheet>
  )
}

export { MobileMenu }
export type { MobileMenuProps }
