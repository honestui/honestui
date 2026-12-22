"use client";

import * as React from "react";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/registry/default/ui/pagination";

const lastPage = 12;

// The first page, the last page, and the pages around the current one.
function visiblePages(page: number) {
  const start = Math.min(Math.max(2, page - 1), lastPage - 3);
  const middle = [start, start + 1, start + 2];
  return [
    1,
    ...(start > 2 ? (["gap-start"] as const) : []),
    ...middle,
    ...(start + 2 < lastPage - 1 ? (["gap-end"] as const) : []),
    lastPage,
  ];
}

const disabledLink = "pointer-events-none";

export default function PaginationDemo() {
  const [page, setPage] = React.useState(5);

  // The href works on its own; the click handler avoids a full page load.
  const linkTo = (target: number) => ({
    href: `/docs/components/pagination?page=${target}`,
    onClick: (event: React.MouseEvent<HTMLAnchorElement>) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      setPage(target);
    },
  });

  return (
    <Pagination aria-label="Project results">
      <PaginationContent className="flex-wrap justify-center">
        <PaginationItem>
          {page === 1 ? (
            <PaginationPrevious aria-disabled="true" className={disabledLink} />
          ) : (
            <PaginationPrevious {...linkTo(page - 1)} />
          )}
        </PaginationItem>
        {visiblePages(page).map((item) => (
          <PaginationItem
            key={item}
            className={
              typeof item === "number" && Math.abs(item - page) <= 1
                ? undefined
                : "hidden @min-[23rem]:block"
            }
          >
            {typeof item === "number" ? (
              <PaginationLink
                {...linkTo(item)}
                aria-label={`Page ${item}`}
                isActive={item === page}
              >
                {item}
              </PaginationLink>
            ) : (
              <PaginationEllipsis />
            )}
          </PaginationItem>
        ))}
        <PaginationItem>
          {page === lastPage ? (
            <PaginationNext aria-disabled="true" className={disabledLink} />
          ) : (
            <PaginationNext {...linkTo(page + 1)} />
          )}
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
