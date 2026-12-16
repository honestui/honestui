import * as React from "react"
import { ArrowRight as ArrowRightIcon, ArrowUpRight as ArrowUpRightIcon } from "honestui/icons"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/default/ui/button"

import type { MarketingAction, MarketingLink } from "./types"

interface ActionGroupProps extends React.ComponentProps<"div"> {
  actions: MarketingAction[]
  size?: "default" | "lg"
  align?: "start" | "center" | "end"
}

const externalProps = (link: MarketingLink) =>
  link.external ? { target: "_blank", rel: "noreferrer" } : undefined

/**
 * One primary action and, at most, one or two others. On a phone the group
 * wraps instead of shrinking, so labels are never cut.
 */
function ActionGroup({ actions, size = "lg", align = "start", className, ...props }: ActionGroupProps) {
  return (
    <div
      data-slot="action-group"
      className={cn(
        "flex flex-wrap items-center gap-2.5",
        align === "center" && "justify-center",
        align === "end" && "md:justify-end",
        className
      )}
      {...props}
    >
      {actions.map((action, index) => (
        <Button
          key={action.label}
          variant={action.variant ?? (index === 0 ? "default" : "outline")}
          size={size}
          className={cn(
            "group/action max-w-full gap-2 whitespace-normal [&_svg]:[stroke-width:1.75]",
            size === "lg" && "min-h-11 px-4 [font-size:0.9375rem] sm:min-h-12 sm:px-5"
          )}
          render={<a href={action.href} {...externalProps(action)} />}
        >
          {action.label}
          {action.external ? (
            <>
              <span className="sr-only"> (opens in a new tab)</span>
              <ArrowUpRightIcon aria-hidden="true" className="size-4" />
            </>
          ) : (
            index === 0 && (
              <ArrowRightIcon
                aria-hidden="true"
                className="size-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover/action:translate-x-0.5 rtl:rotate-180 rtl:motion-safe:group-hover/action:-translate-x-0.5"
              />
            )
          )}
        </Button>
      ))}
    </div>
  )
}

interface TextLinkProps extends Omit<React.ComponentProps<"a">, "href"> {
  link: MarketingLink
}

/** A quiet text action. The arrow moves two pixels on hover. */
function TextLink({ link, className, ...props }: TextLinkProps) {
  const Icon = link.external ? ArrowUpRightIcon : ArrowRightIcon

  return (
    <a
      data-slot="text-link"
      data-touch=""
      href={link.href}
      className={cn(
        "mkt-link group/text-link inline-flex items-center gap-1.5 text-[0.9375rem] leading-6 tracking-[-0.008em] text-(--mkt-ink) [font-weight:500]",
        className
      )}
      {...externalProps(link)}
      {...props}
    >
      {link.label}
      {link.external && <span className="sr-only"> (opens in a new tab)</span>}
      <Icon
        aria-hidden="true"
        className="size-4 shrink-0 text-(--mkt-ink-soft) motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-(--mkt-ease) motion-safe:group-hover/text-link:translate-x-0.5"
      />
    </a>
  )
}

export { ActionGroup, TextLink }
export type { ActionGroupProps, TextLinkProps }
