"use client"

import * as React from "react"

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationFirst,
  PaginationItem,
  PaginationLast,
  PaginationLink,
} from "@/registry/default/ui/pagination"

const lastPage = 48

export default function PaginationFull() {
  const [page, setPage] = React.useState(12)
  const start = Math.max(1, Math.min(page - 1, lastPage - 2))

  const linkTo = (target: number) => ({
    href: `?page=${target}`,
    onClick: (event: React.MouseEvent<HTMLAnchorElement>) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      const nav = event.currentTarget.closest("nav")
      setPage(target)
      requestAnimationFrame(() => nav?.querySelector<HTMLAnchorElement>('[aria-current="page"]')?.focus())
    },
  })

  return (
    <Pagination aria-label="Report pages">
      <PaginationContent>
        <PaginationItem>
          {page === 1 ? <PaginationFirst aria-disabled="true" /> : <PaginationFirst {...linkTo(1)} />}
        </PaginationItem>
        {start > 1 && (
          <PaginationItem className="hidden @min-[18rem]:block">
            <PaginationEllipsis />
          </PaginationItem>
        )}
        {[start, start + 1, start + 2].map((number) => (
          <PaginationItem key={number}>
            <PaginationLink
              {...linkTo(number)}
              aria-label={`Page ${number}`}
              isActive={number === page}
            >
              {number}
            </PaginationLink>
          </PaginationItem>
        ))}
        {start + 2 < lastPage && (
          <PaginationItem className="hidden @min-[18rem]:block">
            <PaginationEllipsis />
          </PaginationItem>
        )}
        <PaginationItem>
          {page === lastPage ? (
            <PaginationLast aria-disabled="true" />
          ) : (
            <PaginationLast {...linkTo(lastPage)} />
          )}
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
