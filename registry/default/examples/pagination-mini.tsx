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
    <div className="grid w-full max-w-sm gap-6">
      <div className="text-center" aria-live="polite">
        <p className="m-0 text-sm font-medium text-foreground">{entries[index].title}</p>
        <p className="m-0 text-sm text-muted-foreground">{entries[index].date}</p>
      </div>
      <Pagination aria-label="Updates">
        <PaginationContent className="w-full justify-between">
          <PaginationItem>
            {index > 0 ? <PaginationPrevious {...linkTo(index - 1)} /> : null}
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
