"use client";

import * as React from "react";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from "@/registry/default/ui/pagination";

export default function PaginationCompact() {
  const [page, setPage] = React.useState(3);

  return (
    <Pagination aria-label="Invoice pages">
      <PaginationContent>
        {[1, 2, 3, 4].map((item) => (
          <PaginationItem key={item}>
            <PaginationLink
              href={`/docs/components/pagination?page=${item}`}
              aria-label={`Page ${item}`}
              isActive={item === page}
              onClick={(event) => {
                event.preventDefault();
                setPage(item);
              }}
            >
              {item}
            </PaginationLink>
          </PaginationItem>
        ))}
      </PaginationContent>
    </Pagination>
  );
}
