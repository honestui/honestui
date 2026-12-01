import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/registry/default/ui/pagination"

import { fixture } from "../fixture"

export default fixture({
  name: "pagination",
  parts: {
    // Previous and Next reuse the link slot with classes of their own.
    "[data-slot=pagination-link][aria-label='Go to previous page']": "pagination-previous",
    "[data-slot=pagination-link][aria-label='Go to previous page'] > svg": "pagination-previous-icon",
    "[data-slot=pagination-link][aria-label='Go to next page']": "pagination-next",
    "[data-slot=pagination-link][aria-label='Go to next page'] > svg": "pagination-next-icon",
    "[data-slot=pagination-link] > span": "pagination-link-label",
    "[data-slot=pagination-ellipsis] > svg": "pagination-ellipsis-icon",
    "[data-slot=pagination-ellipsis] > span": "pagination-ellipsis-label",
  },
  axes: {
    active: { values: [false, true], on: "pagination-link", attr: "aria-current" },
    size: {
      values: ["icon", "default", "xs", "sm", "lg", "xl", "icon-sm", "icon-lg"],
      on: "pagination-link",
    },
  },
  render: ({ active, size }) => (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href="?page=1" />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href="?page=2" isActive={active as boolean} size={size as never}>
            2
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href="?page=3" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
})
