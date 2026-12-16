import { ChevronDown } from "honestui/icons"

import { cn } from "@/lib/utils"
import { RectoMark } from "@/registry/default/blocks/components/recto-mark"

export const PAGE =
  "relative mx-auto w-full max-w-[76rem] px-4 pt-6 pb-12 text-[var(--hui-color-foreground-base-primary)] [overflow-wrap:anywhere] sm:px-7 lg:px-12 lg:pt-10 [--ink-blue:#174fc7] [--soft-blue:#eef4ff] [--line:#13254b1a] [--surface:#fff] [--neutral:#f5f6f8] dark:[--ink-blue:#98baff] dark:[--soft-blue:#1d2a44] dark:[--line:#ffffff1a] dark:[--surface:#1d1e22] dark:[--neutral:#202125]"

export const PAGE_TITLE =
  "m-0 text-[clamp(1.65rem,2.6vw,2.125rem)] leading-[1.15] font-semibold tracking-tight text-balance"

export const PANEL =
  "min-w-0 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] shadow-[0_1px_2px_rgba(8,22,48,.035)]"

/** Provide the paths that exist in your app, or omit navigation when nesting inside a shell. */
export interface PageNavigation {
  workspace: string
  home: string
  area: string
  items: { href: string; label: string; current?: boolean }[]
}

export function WorkspaceBar({ navigation }: { navigation?: PageNavigation }) {
  if (!navigation) return null
  const { workspace, home, area, items } = navigation
  const current = items.find((item) => item.current)
  return (
    <nav
      aria-label={area}
      className="mb-6 flex items-center justify-between gap-3 border-b border-[var(--line)] pb-4 sm:mb-8 sm:pb-5"
    >
      <div className="flex min-w-0 items-center gap-3 text-[14px]">
        <a
          href={home}
          className="flex min-w-0 items-center gap-2 rounded-md font-medium tracking-[-0.01em] hover:text-[var(--ink-blue)] focus-visible:[outline:var(--hui-focus-ring)]"
        >
          <RectoMark className="size-5 shrink-0 text-[var(--hui-color-background-accent-emphasis)]" />
          <span className="truncate">{workspace}</span>
        </a>
        <span aria-hidden="true" className="text-[var(--hui-color-foreground-base-tertiary)] max-md:hidden">
          /
        </span>
        <span className="shrink-0 text-[var(--hui-color-foreground-base-secondary)] max-md:hidden">{area}</span>
      </div>
      <div className="hidden flex-wrap items-center justify-end gap-1 md:flex">
        {items.map(({ label, href, current }) => (
          <a
            key={href}
            href={href}
            aria-current={current ? "page" : undefined}
            className={cn(
              "rounded-[9px] px-3 py-1.5 text-[13px] leading-5 font-medium transition-colors focus-visible:[outline:var(--hui-focus-ring)]",
              current
                ? "bg-[var(--soft-blue)] text-[var(--ink-blue)]"
                : "text-[var(--hui-color-foreground-base-secondary)] hover:bg-[var(--neutral)] hover:text-[var(--hui-color-foreground-base-primary)]"
            )}
          >
            {label}
          </a>
        ))}
      </div>
      {items.length > 0 && (
        <label className="relative flex min-h-9 max-w-[60%] shrink-0 items-center gap-1 rounded-[9px] bg-[var(--soft-blue)] px-2.5 text-[13px] font-medium text-[var(--ink-blue)] focus-within:[outline:var(--hui-focus-ring)] md:hidden">
          <span aria-hidden="true" className="truncate">
            {current?.label ?? area}
          </span>
          <ChevronDown aria-hidden="true" className="size-3.5 shrink-0" />
          <select
            aria-label={area}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
            value={current?.href ?? ""}
            onChange={(event) => window.location.assign(event.currentTarget.value)}
          >
            {!current && (
              <option value="" disabled>
                {area}
              </option>
            )}
            {items.map((item) => (
              <option key={item.href} value={item.href}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      )}
    </nav>
  )
}
