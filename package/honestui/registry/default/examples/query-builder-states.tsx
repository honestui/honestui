"use client"

import * as React from "react"

import {
  createQueryGroup,
  QueryBuilder,
} from "@/registry/default/product/query-builder/query-builder"

import { DEMO_QUERY, ORDER_FIELDS } from "./query-builder-example-data"

const label =
  "m-0 text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]"

export default function QueryBuilderStates() {
  const [query, setQuery] = React.useState(() => createQueryGroup("and", [], "empty"))

  return (
    <div className="flex w-full max-w-3xl min-w-0 flex-col gap-[var(--hui-space-6)]">
      <div className="flex min-w-0 flex-col gap-[var(--hui-space-3)]">
        <p className={label}>Empty</p>
        <QueryBuilder
          aria-label="Empty order conditions"
          fields={ORDER_FIELDS}
          value={query}
          onValueChange={setQuery}
        />
      </div>
      <div className="flex min-w-0 flex-col gap-[var(--hui-space-3)]">
        <p className={label}>Disabled</p>
        <QueryBuilder
          aria-label="Disabled order conditions"
          fields={ORDER_FIELDS}
          value={DEMO_QUERY}
          disabled
        />
      </div>
    </div>
  )
}
