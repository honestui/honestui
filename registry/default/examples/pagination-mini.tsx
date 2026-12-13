"use client";

import * as React from "react";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/registry/default/ui/pagination";

const entries = [
  { title: "Faster exports", date: "March 12" },
  { title: "Shared project folders", date: "February 27" },
  { title: "New billing page", date: "February 9" },
] as const;

export default function PaginationMini() {
  const [index, setIndex] = React.useState(0);

  const linkTo = (target: number) => ({
    href: `/docs/components/pagination?entry=${target + 1}`,
    onClick: (event: React.MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      setIndex(target);
    },
  });

  return (
    <div className="grid w-full max-w-xs gap-4 overflow-hidden rounded-2xl border bg-background pt-5 shadow-[var(--hui-shadow-feather)]">
      <span className="justify-self-center rounded-full bg-[var(--hui-color-background-neutral-secondary)] px-2.5 py-1 text-xs font-medium text-muted-foreground">
        Product updates
      </span>
      <div className="grid gap-1 text-center" aria-live="polite">
        <p className="m-0 text-lg font-semibold tracking-tight text-foreground">{entries[index].title}</p>
        <p className="m-0 text-sm text-muted-foreground">{entries[index].date}</p>
      </div>
      <Pagination aria-label="Updates">
        <PaginationContent className="w-full items-center justify-between border-t bg-[var(--hui-color-background-base-secondary)] px-2 py-1.5 [&>li]:min-w-9">
          <PaginationItem>
            {index > 0 ? <PaginationPrevious {...linkTo(index - 1)} /> : null}
          </PaginationItem>
          <PaginationItem className="text-center text-xs font-medium text-muted-foreground tabular-nums">
            <span data-pagination-current="">{index + 1}</span> / {entries.length}
          </PaginationItem>
          <PaginationItem>
            {index < entries.length - 1 ? (
              <PaginationNext {...linkTo(index + 1)} />
            ) : null}
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
