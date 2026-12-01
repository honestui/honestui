import { Tooltip, TooltipPopup, TooltipProvider, TooltipTrigger } from "@/registry/default/ui/tooltip"

import { fixture, Root } from "../fixture"

export default fixture({
  name: "tooltip",
  element: "hui-tooltip",
  render: () => (
    <Root name="tooltip">
      <TooltipProvider>
        <Tooltip open>
          <TooltipTrigger>Copy</TooltipTrigger>
          <TooltipPopup>Copy link</TooltipPopup>
        </Tooltip>
      </TooltipProvider>
    </Root>
  ),
})
