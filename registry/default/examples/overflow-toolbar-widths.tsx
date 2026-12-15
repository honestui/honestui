"use client"

import * as React from "react"

import {
  Copy as CopyIcon,
  Download as DownloadIcon,
  Printer as PrinterIcon,
  Share as ShareIcon,
} from "honestui/icons"

import {
  OverflowToolbar,
  OverflowToolbarGroup,
  OverflowToolbarItem,
  OverflowToolbarMore,
} from "@/registry/default/product/overflow-toolbar/overflow-toolbar"

const widths = [
  { name: "Wide", width: 520 },
  { name: "Medium", width: 340 },
  { name: "Narrow", width: 180 },
]

export default function OverflowToolbarWidths() {
  const [selection, setSelection] = React.useState("")
  return (
    <div className="flex w-full max-w-xl min-w-0 flex-col gap-[var(--hui-space-5)]">
      {widths.map(({ name, width }) => (
        <div key={name} className="flex min-w-0 flex-col gap-[var(--hui-space-2)]">
          <span className="text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]">
            {name}
          </span>
          <div className="max-w-full" style={{ width }}>
            <OverflowToolbar aria-label={`Invoice, ${name.toLowerCase()}`}>
              <OverflowToolbarItem
                priority="always"
                label="Share"
                onSelect={() => setSelection(`${name} · Share`)}
                icon={<ShareIcon aria-hidden="true" />}
              />
              <OverflowToolbarGroup label="Export">
                <OverflowToolbarItem
                  priority={3}
                  label="Download"
                  onSelect={() => setSelection(`${name} · Download`)}
                  icon={<DownloadIcon aria-hidden="true" />}
                />
                <OverflowToolbarItem
                  priority={2}
                  label="Copy link"
                  onSelect={() => setSelection(`${name} · Copy link`)}
                  icon={<CopyIcon aria-hidden="true" />}
                />
                <OverflowToolbarItem
                  priority={1}
                  label="Print"
                  onSelect={() => setSelection(`${name} · Print`)}
                  icon={<PrinterIcon aria-hidden="true" />}
                />
              </OverflowToolbarGroup>
              <OverflowToolbarMore />
            </OverflowToolbar>
          </div>
        </div>
      ))}
      <p role="status" className="m-0 min-h-5 text-xs text-[var(--hui-color-foreground-base-secondary)]">
        {selection ? `Selected ${selection}` : "Choose an action in any width."}
      </p>
    </div>
  )
}
