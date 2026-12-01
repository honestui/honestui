import { Copy as CopyIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import {
  Tooltip,
  TooltipPopup,
  TooltipTrigger,
} from "@/registry/default/ui/tooltip"

export default function TooltipDemo() {
  return (
    <Tooltip>
      <TooltipTrigger
        render={<Button variant="secondary" size="icon" />}
        aria-label="Copy link"
      >
        <CopyIcon aria-hidden="true" />
      </TooltipTrigger>
      <TooltipPopup>Copy link</TooltipPopup>
    </Tooltip>
  )
}
