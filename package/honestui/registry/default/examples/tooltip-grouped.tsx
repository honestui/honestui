import { Bold as BoldIcon, Italic as ItalicIcon, Underline as UnderlineIcon } from "honestui/icons"

import { Toggle, ToggleGroup } from "@/registry/default/ui/toggle"
import {
  Tooltip,
  TooltipPopup,
  TooltipProvider,
  TooltipTrigger,
} from "@/registry/default/ui/tooltip"

export default function TooltipGrouped() {
  return (
    <TooltipProvider>
      <ToggleGroup defaultValue={["bold"]} multiple aria-label="Text style">
        <Tooltip>
          <TooltipTrigger
            render={<Toggle value="bold" aria-label="Bold" />}
          >
            <BoldIcon aria-hidden="true" />
          </TooltipTrigger>
          <TooltipPopup>Bold</TooltipPopup>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Toggle value="italic" aria-label="Italic" />
            }
          >
            <ItalicIcon aria-hidden="true" />
          </TooltipTrigger>
          <TooltipPopup>Italic</TooltipPopup>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Toggle value="underline" aria-label="Underline" />
            }
          >
            <UnderlineIcon aria-hidden="true" />
          </TooltipTrigger>
          <TooltipPopup>Underline</TooltipPopup>
        </Tooltip>
      </ToggleGroup>
    </TooltipProvider>
  )
}
