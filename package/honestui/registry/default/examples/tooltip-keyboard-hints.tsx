import { Button } from "@/registry/default/ui/button"
import {
  Tooltip,
  TooltipPopup,
  TooltipTrigger,
} from "@/registry/default/ui/tooltip"

export default function TooltipKeyboardHints() {
  return (
    <Tooltip>
      <TooltipTrigger
        render={<Button variant="secondary" />}
        aria-keyshortcuts="Control+S"
      >
        Save
      </TooltipTrigger>
      <TooltipPopup>
        <span className="flex items-center gap-2">
          Save changes
          <kbd className="rounded-sm bg-muted px-1 font-sans text-xs text-muted-foreground">
            Ctrl S
          </kbd>
        </span>
      </TooltipPopup>
    </Tooltip>
  )
}
