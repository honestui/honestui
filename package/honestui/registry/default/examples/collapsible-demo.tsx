import { ChevronDown as ChevronDownIcon } from "honestui/icons"

import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/registry/default/ui/collapsible"

export default function CollapsibleDemo() {
  return (
    <Collapsible className="w-full max-w-xs rounded-xl border bg-background p-4 shadow-[var(--hui-shadow-feather)]">
      <CollapsibleTrigger className="inline-flex w-full items-center justify-between gap-2 text-sm font-semibold! motion-safe:[&_svg]:transition-transform data-panel-open:[&_svg]:rotate-180">
        Recovery keys
        <ChevronDownIcon aria-hidden="true" className="size-4" />
      </CollapsibleTrigger>
      <p className="mt-1 text-[13px] text-muted-foreground">
        3 unused keys · Keep a copy somewhere safe.
      </p>
      <CollapsiblePanel>
        <ul className="flex flex-col gap-1 py-2 text-sm text-muted-foreground">
          <li className="rounded-sm bg-muted px-2 py-1 font-mono">
            4829-1735-6621
          </li>
          <li className="rounded-sm bg-muted px-2 py-1 font-mono">
            9182-6407-5532
          </li>
          <li className="rounded-sm bg-muted px-2 py-1 font-mono">
            3051-7924-9018
          </li>
        </ul>
      </CollapsiblePanel>
    </Collapsible>
  )
}
