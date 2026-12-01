"use client";

import * as React from "react";

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/registry/default/ui/pagination";

const invoices = [
  "INV-1048, Northstar",
  "INV-1047, Cedar Health",
  "INV-1046, Harbor Finance",
  "INV-1045, Juniper Works",
  "INV-1044, Beacon Labs",
  "INV-1043, Field Notes",
  "INV-1042, Signal House",
];

const pageSize = 3;
const pageCount = Math.ceil(invoices.length / pageSize);

const disabledLink =
  "pointer-events-none text-[var(--hui-color-foreground-base-tertiary)]";

export default function PaginationResults() {
  const [page, setPage] = React.useState(1);
  const first = (page - 1) * pageSize;
  const rows = invoices.slice(first, first + pageSize);

  const linkTo = (target: number) => ({
    href: `/docs/components/pagination?page=${target}`,
    onClick: (event: React.MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      setPage(target);
    },
  });

  return (
    <div className="grid w-full max-w-xl gap-4">
      <ul className="m-0 min-h-[8.25rem] list-none p-0">
        {rows.map((invoice) => (
          <li
            key={invoice}
            className="border-b-[0.5px] border-border px-2 py-3 text-sm text-foreground"
          >
            {invoice}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 ps-2 text-sm text-muted-foreground" aria-live="polite">
          Showing {first + 1} to {first + rows.length} of {invoices.length}
        </p>
        <Pagination aria-label="Invoices" className="mx-0 w-auto">
          <PaginationContent>
            <PaginationItem>
              {page === 1 ? (
                <PaginationPrevious aria-disabled="true" className={disabledLink} />
              ) : (
                <PaginationPrevious {...linkTo(page - 1)} />
              )}
            </PaginationItem>
            {Array.from({ length: pageCount }, (_, index) => index + 1).map((item) => (
              <PaginationItem key={item} className="max-sm:hidden">
                <PaginationLink
                  {...linkTo(item)}
                  aria-label={`Page ${item}`}
                  isActive={item === page}
                >
                  {item}
                </PaginationLink>
              </PaginationItem>
            ))}
            <PaginationItem>
              {page === pageCount ? (
                <PaginationNext aria-disabled="true" className={disabledLink} />
              ) : (
                <PaginationNext {...linkTo(page + 1)} />
              )}
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
