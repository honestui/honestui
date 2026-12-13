"use client"

import * as React from "react"
import { Search as SearchIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { TextLink } from "@/registry/default/marketing/foundation/action-group"
import { RectoLogo } from "@/registry/default/marketing/foundation/example-brands"
import { MobileMenu } from "@/registry/default/marketing/foundation/mobile-menu"
import { MarketingContainer } from "@/registry/default/marketing/foundation/section"
import type {
  MarketingAction,
  MarketingLink,
} from "@/registry/default/marketing/foundation/types"
import {
  CAST,
  SceneChange,
  SceneMeta,
  SceneStatus,
  type CastMember,
  type Status,
} from "@/registry/default/marketing/scenes/parts"
import { Button } from "@/registry/default/ui/button"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuPositioner,
  NavigationMenuTrigger,
} from "@/registry/default/ui/navigation-menu"

interface NavigationProductMenuLink extends MarketingLink {
  description: string
  /** A small picture of the feature, shown beside the columns while the link is pointed at or focused. */
  preview?: React.ReactNode
}

interface NavigationProductMenu {
  label: string
  groups: { label: string; links: NavigationProductMenuLink[] }[]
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

/* ---- Menu previews: one small, true picture per feature. ------------------ */

function PreviewCard({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "rounded-(--mkt-radius-control) border border-solid border-(--mkt-line-strong) bg-(--mkt-frame) p-4 text-[0.8125rem] leading-5 text-(--mkt-ink)",
        className
      )}
      {...props}
    />
  )
}

const CAST_TONE: Record<CastMember, string> = {
  ines: "sky",
  tomas: "gold",
  priya: "mint",
  jonas: "pink",
  mara: "iris",
}

/** A small avatar whose initials stay legible on their tint. */
function PreviewAvatar({ who }: { who: CastMember }) {
  const tone = CAST_TONE[who]
  return (
    <span
      className="inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[0.625rem] tracking-[0.01em] [font-weight:600]"
      style={{
        background: `color-mix(in oklch, var(--hui-viz-${tone}-6) 55%, var(--mkt-frame))`,
        color: `color-mix(in oklch, var(--hui-viz-${tone}-11) 62%, var(--mkt-ink))`,
      }}
    >
      {CAST[who].initials}
    </span>
  )
}

function DocumentsPreview() {
  return (
    <PreviewCard>
      <SceneMeta className="block text-[0.8125rem]">Returns policy, EU</SceneMeta>
      <p className="m-0 mt-1.5">
        Customers can return unworn items within <SceneChange from="30" to="45" /> days of delivery.
      </p>
      <div className="mt-3 flex items-start gap-2 rounded-(--mkt-radius-control) bg-(--mkt-frame-inset) p-2">
        <PreviewAvatar who="tomas" />
        <span className="text-(--mkt-ink-soft)">45 days matches the winter policy.</span>
      </div>
    </PreviewCard>
  )
}

function VersionsPreview() {
  return (
    <PreviewCard>
      <SceneMeta className="block text-[0.8125rem]">Version 3 → 4</SceneMeta>
      <div className="mt-2 flex flex-col gap-1.5">
        <p className="m-0">
          within <SceneChange from="30" to="45" /> days
        </p>
        <p className="m-0">
          within <SceneChange from="14 days" to="5 working days" />
        </p>
      </div>
    </PreviewCard>
  )
}

function SearchPreview() {
  return (
    <PreviewCard className="p-0">
      <div className="flex h-10 items-center gap-2 border-b border-(--mkt-line) px-4">
        <SearchIcon aria-hidden="true" className="size-3.5 text-(--mkt-ink-soft)" strokeWidth={1.75} />
        <span>cutoff time</span>
        <span className="h-3.5 w-px bg-(--mkt-accent)" />
      </div>
      <div className="p-4">
        <div>
          <SceneMeta className="block text-[0.8125rem]">Returns policy, EU · Return window</SceneMeta>
          <p className="m-0">
            …can be returned until 31 January, before the{" "}
            <mark className="rounded-(--hui-radius-1) bg-(--mkt-accent-wash) px-0.5 text-(--mkt-accent-ink)">
              cutoff time
            </mark>{" "}
            of 17:00.
          </p>
        </div>
      </div>
    </PreviewCard>
  )
}

function ApprovalsPreview() {
  const rows: { who: CastMember; status: Status; label: string }[] = [
    { who: "ines", status: "approved", label: "Approved" },
    { who: "tomas", status: "approved", label: "Approved" },
    { who: "priya", status: "waiting", label: "Due Thu" },
  ]
  return (
    <PreviewCard>
      <div className="flex items-center justify-between">
        <span className="[font-weight:500]">Version 4</span>
        <SceneMeta className="text-[0.8125rem] tabular-nums">2 of 3</SceneMeta>
      </div>
      <div className="mt-2.5 flex flex-col gap-2">
        {rows.map((row) => (
          <div key={row.who} className="flex items-center gap-2">
            <PreviewAvatar who={row.who} />
            <span className="min-w-0 truncate">{CAST[row.who].team}</span>
            <SceneStatus status={row.status} label={row.label} className="ms-auto text-[0.8125rem]" />
          </div>
        ))}
      </div>
    </PreviewCard>
  )
}

function SchedulesPreview() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri"]
  const due: Record<string, CastMember> = { Tue: "ines", Wed: "tomas", Thu: "priya" }
  return (
    <PreviewCard>
      <SceneMeta className="block text-[0.8125rem]">Review week · 8 to 12 December</SceneMeta>
      <div className="mt-2.5 grid grid-cols-5 gap-1.5">
        {days.map((day) => (
          <div
            key={day}
            className={cn(
              "flex h-[4.5rem] flex-col items-center justify-between rounded-(--mkt-radius-control) py-2",
              day === "Thu" ? "bg-(--mkt-accent-wash)" : "bg-(--mkt-frame-inset)"
            )}
          >
            <span className={cn("text-[0.8125rem]", day === "Thu" ? "text-(--mkt-accent-ink)" : "text-(--mkt-ink-soft)")}>
              {day}
            </span>
            {due[day] && <PreviewAvatar who={due[day]} />}
          </div>
        ))}
      </div>
    </PreviewCard>
  )
}

function AuditPreview() {
  const events: { who: CastMember; what: string; when: string }[] = [
    { who: "tomas", what: "approved version 4", when: "Wed 9:44" },
    { who: "ines", what: "approved version 4", when: "Tue 14:10" },
    { who: "jonas", what: "asked for approval", when: "Tue 9:12" },
  ]
  return (
    <PreviewCard>
      <div className="flex flex-col gap-2.5">
        {events.map((event) => (
          <div key={event.when} className="flex items-center gap-2">
            <PreviewAvatar who={event.who} />
            <span className="min-w-0 truncate">
              {CAST[event.who].name.split(" ")[0]}{" "}
              <span className="text-(--mkt-ink-soft)">{event.what}</span>
            </span>
            <SceneMeta className="ms-auto shrink-0 text-[0.8125rem] tabular-nums">{event.when}</SceneMeta>
          </div>
        ))}
      </div>
    </PreviewCard>
  )
}

const DEFAULT_MENU: NavigationProductMenu = {
  label: "Product",
  groups: [
    {
      label: "Write and review",
      links: [
        {
          label: "Documents",
          href: "#documents",
          description: "Draft, comment and track changes",
          preview: <DocumentsPreview />,
        },
        {
          label: "Versions",
          href: "#versions",
          description: "Compare any two, word by word",
          preview: <VersionsPreview />,
        },
        {
          label: "Search",
          href: "#search",
          description: "Find the sentence, not the file",
          preview: <SearchPreview />,
        },
      ],
    },
    {
      label: "Decide and publish",
      links: [
        {
          label: "Approvals",
          href: "#approvals",
          description: "Ask, answer and lock a version",
          preview: <ApprovalsPreview />,
        },
        {
          label: "Schedules",
          href: "#schedules",
          description: "Plan who reads when",
          preview: <SchedulesPreview />,
        },
        {
          label: "Audit record",
          href: "#audit",
          description: "Who approved what, and when",
          preview: <AuditPreview />,
        },
      ],
    },
  ],
}

const DEFAULT_LINKS: MarketingLink[] = [
  { label: "Customers", href: "#customers" },
  { label: "Pricing", href: "#pricing" },
  { label: "Guides", href: "#guides" },
]

const triggerClass = "min-h-9 px-3 [font-size:0.875rem] [font-weight:450]"

/**
 * Wordmark, a few links, one menu worth opening, and one thing to do. The menu
 * shows a small picture of each feature as the visitor points at it.
 */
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
  const previewLinks = menu.groups.flatMap((group) => group.links).filter((link) => link.preview)
  const hasPreviews = previewLinks.length > 0
  // The approvals preview leads, since it is what the product is for.
  const [preview, setPreview] = React.useState<string | null>(null)
  const shown =
    previewLinks.find((link) => link.label === preview) ??
    previewLinks.find((link) => link.label === "Approvals") ??
    previewLinks[0]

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

        <NavigationMenu className="hidden lg:block" aria-label="Main" viewport={false}>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger className={triggerClass}>{menu.label}</NavigationMenuTrigger>
              <NavigationMenuContent className={cn("p-0", hasPreviews ? "sm:w-[56rem]" : "sm:w-[41rem]")}>
                <div className={cn("grid gap-x-4 p-4", hasPreviews ? "grid-cols-[1fr_1fr_18.5rem]" : "grid-cols-2")}>
                  {menu.groups.map((group) => (
                    <div key={group.label}>
                      <p className="m-0 px-3 pt-1.5 pb-2 text-[0.8125rem] leading-5 text-(--mkt-ink-soft)">
                        {group.label}
                      </p>
                      <ul className="m-0 grid list-none gap-0.5 p-0">
                        {group.links.map((link) => {
                          const current = hasPreviews && link.label === shown?.label
                          return (
                            <li key={link.label}>
                              <NavigationMenuLink
                                href={link.href}
                                onPointerEnter={() => link.preview && setPreview(link.label)}
                                onFocus={() => link.preview && setPreview(link.label)}
                                className={cn(
                                  "gap-0 px-3 py-2.5",
                                  current && "bg-[var(--hui-color-background-overlay-hover)]"
                                )}
                              >
                                <span className="text-[0.9375rem] leading-6 tracking-[-0.008em] [font-weight:500]">
                                  {link.label}
                                </span>
                                <span className="text-[0.8125rem] leading-5 text-(--mkt-ink-soft)">
                                  {link.description}
                                </span>
                              </NavigationMenuLink>
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  ))}
                  {hasPreviews && shown && (
                    // A picture of the feature being pointed at. It follows the pointer and
                    // focus, so it is decoration: the link already says what it is.
                    <div
                      aria-hidden="true"
                      className="grid rounded-(--mkt-radius-frame) bg-(--mkt-wash) p-4"
                    >
                      <div className="grid items-center">
                        {previewLinks.map((link) => (
                          <div
                            key={link.label}
                            className={cn(
                              "[grid-area:1/1] motion-safe:transition-[opacity,translate] motion-safe:duration-300 motion-safe:ease-(--mkt-ease)",
                              link.label === shown.label
                                ? "translate-y-0 opacity-100"
                                : "pointer-events-none translate-y-1 opacity-0"
                            )}
                          >
                            {link.preview}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                {menu.note && (
                  <div className="flex items-center justify-between gap-6 border-t border-(--mkt-line) px-7 py-3.5">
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
          {/* Centered under the links, so the wide menu stays inside the page's edges. */}
          <NavigationMenuPositioner align="center" sideOffset={6} />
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

export type { NavigationProductMenu, NavigationProductMenuLink, NavigationProductProps }
