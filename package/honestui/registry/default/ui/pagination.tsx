import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import {
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  ChevronsLeft as ChevronsLeftIcon,
  ChevronsRight as ChevronsRightIcon,
  Ellipsis as MoreHorizontalIcon,
} from "honestui/icons"

import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/registry/default/ui/button"

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      role="navigation"
      aria-label="Pagination"
      data-slot="pagination"
      className={cn("@container mx-auto flex w-full min-w-0 justify-center", className)}
      {...props}
    />
  )
}

function PaginationContent({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn(
        "m-0 flex min-w-0 list-none flex-row flex-wrap items-center justify-center gap-1 p-0",
        className
      )}
      {...props}
    />
  )
}

function PaginationItem({
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="pagination-item"
      className={cn("list-none", className)}
      {...props}
    />
  )
}

type PaginationLinkProps = {
  isActive?: boolean
  size?: React.ComponentProps<typeof Button>["size"]
} & useRender.ComponentProps<"a">

function PaginationLink({
  className,
  isActive,
  size = "icon",
  render,
  ...props
}: PaginationLinkProps) {
  const defaultProps = {
    "aria-current": isActive ? ("page" as const) : undefined,
    // A disabled boundary without an href loses the anchor's native role.
    role: !render && !props.href && (props["aria-disabled"] === true || props["aria-disabled"] === "true")
      ? "link"
      : undefined,
    "data-slot": "pagination-link",
    "data-active": isActive,
    // A rendered element such as a router Link keeps the button styling.
    className: cn(
      buttonVariants({
        // Use a raised edge and accent ink to distinguish the current page.
        variant: isActive ? "outline" : "ghost",
        size,
      }),
      isActive && "text-[var(--hui-accent-11)] border-[var(--hui-color-border-accent-primary)] [font-weight:var(--hui-font-weight-semibold)]",
      "tabular-nums aria-disabled:cursor-not-allowed aria-disabled:text-[var(--hui-color-foreground-base-disabled,var(--hui-color-foreground-base-tertiary))] aria-disabled:hover:bg-transparent aria-disabled:active:scale-100",
      className
    ),
  }

  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(defaultProps, props),
  })
}

function PaginationPrevious({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      size="default"
      className={cn("@max-lg:size-[var(--hui-density-control-height,36px)] @max-lg:p-0", className)}
      {...props}
    >
      <ChevronLeftIcon aria-hidden="true" className="@lg:-ms-1 rtl:rotate-180" />
      <span className="@max-lg:hidden">Previous</span>
    </PaginationLink>
  )
}

function PaginationNext({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink
      aria-label="Go to next page"
      size="default"
      className={cn("@max-lg:size-[var(--hui-density-control-height,36px)] @max-lg:p-0", className)}
      {...props}
    >
      <span className="@max-lg:hidden">Next</span>
      <ChevronRightIcon aria-hidden="true" className="@lg:-me-1 rtl:rotate-180" />
    </PaginationLink>
  )
}

function PaginationFirst(props: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink aria-label="Go to first page" {...props}>
      <ChevronsLeftIcon aria-hidden="true" className="rtl:rotate-180" />
    </PaginationLink>
  )
}

function PaginationLast(props: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink aria-label="Go to last page" {...props}>
      <ChevronsRightIcon aria-hidden="true" className="rtl:rotate-180" />
    </PaginationLink>
  )
}

function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="pagination-ellipsis"
      className={cn("flex min-w-6 items-center justify-center text-[var(--hui-color-foreground-base-tertiary)]", className)}
      {...props}
    >
      <MoreHorizontalIcon aria-hidden="true" className="size-4" />
      <span className="sr-only">More pages</span>
    </span>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationFirst,
  PaginationLast,
  PaginationEllipsis,
}
