import { ChevronDown as ChevronDownIcon } from "honestui/icons"

import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/registry/default/ui/collapsible"

export default function CollapsibleReleaseNotes() {
  return (
    <Collapsible className="w-full max-w-md rounded-xl border bg-background p-4 shadow-[var(--hui-shadow-soft)]" defaultOpen>
      <CollapsibleTrigger className="flex w-full items-center justify-between text-sm font-semibold! motion-safe:[&_svg]:transition-transform data-panel-open:[&_svg]:rotate-180">
        What changed in version 2.4
        <ChevronDownIcon aria-hidden="true" className="size-4" />
      </CollapsibleTrigger>
      <CollapsiblePanel className="text-sm text-muted-foreground">
        <p className="pt-3">
        Keyboard shortcuts in the command menu, a compact table view, and clearer
        focus rings.
        </p>
      </CollapsiblePanel>
    </Collapsible>
  )
}
