import {
  Archive as ArchiveIcon,
  Download as DownloadIcon,
  Trash2 as Trash2Icon,
} from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import {
  Tooltip,
  TooltipPopup,
  TooltipProvider,
  TooltipTrigger,
} from "@/registry/default/ui/tooltip"

const actions = [
  { label: "Download", icon: DownloadIcon },
  { label: "Archive", icon: ArchiveIcon },
  { label: "Delete", icon: Trash2Icon },
]

export default function TooltipIconRow() {
  return (
    <TooltipProvider>
      <div className="flex gap-1 rounded-2xl border bg-background p-1 shadow-[var(--hui-shadow-soft)]">
        {actions.map(({ label, icon: Icon }) => (
          <Tooltip key={label}>
            <TooltipTrigger
              render={<Button variant="ghost" size="icon" />}
              aria-label={label}
            >
              <Icon aria-hidden="true" />
            </TooltipTrigger>
            <TooltipPopup>{label}</TooltipPopup>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  )
}
