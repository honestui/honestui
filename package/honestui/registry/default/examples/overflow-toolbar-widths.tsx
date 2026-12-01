"use client"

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

/** The same actions in three containers. They do nothing in this preview. */
export default function OverflowToolbarWidths() {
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
                icon={<ShareIcon aria-hidden="true" />}
              />
              <OverflowToolbarGroup label="Export">
                <OverflowToolbarItem
                  priority={3}
                  label="Download"
                  icon={<DownloadIcon aria-hidden="true" />}
                />
                <OverflowToolbarItem
                  priority={2}
                  label="Copy link"
                  icon={<CopyIcon aria-hidden="true" />}
                />
                <OverflowToolbarItem
                  priority={1}
                  label="Print"
                  icon={<PrinterIcon aria-hidden="true" />}
                />
              </OverflowToolbarGroup>
              <OverflowToolbarMore />
            </OverflowToolbar>
          </div>
        </div>
      ))}
    </div>
  )
}
