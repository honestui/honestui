import { Button } from "@/registry/default/ui/button"
import {
  Tooltip,
  TooltipPopup,
  TooltipProvider,
  TooltipTrigger,
} from "@/registry/default/ui/tooltip"

const sides = [
  { side: "top", label: "Top" },
  { side: "right", label: "Right" },
  { side: "bottom", label: "Bottom" },
  { side: "left", label: "Left" },
] as const

export default function TooltipPlacement() {
  return (
    <TooltipProvider>
      <div className="flex flex-wrap justify-center gap-3">
        {sides.map(({ side, label }) => (
          <Tooltip key={side}>
            <TooltipTrigger render={<Button variant="secondary" />}>
              {label}
            </TooltipTrigger>
            <TooltipPopup side={side}>Opens on the {side}</TooltipPopup>
          </Tooltip>
        ))}
        <Tooltip>
          <TooltipTrigger render={<Button variant="secondary" />}>
            No arrow
          </TooltipTrigger>
          <TooltipPopup showArrow={false}>Sits closer to the button</TooltipPopup>
        </Tooltip>
      </div>
    </TooltipProvider>
  )
}
