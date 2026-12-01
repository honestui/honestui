import { Button } from "@/registry/default/ui/button"
import {
  Tooltip,
  TooltipPopup,
  TooltipTrigger,
} from "@/registry/default/ui/tooltip"

const delays = [
  { delay: 0, label: "Instant" },
  { delay: 600, label: "Default" },
  { delay: 1200, label: "Slow" },
]

export default function TooltipDelay() {
  return (
    <div className="flex flex-wrap gap-3">
      {delays.map(({ delay, label }) => (
        <Tooltip key={delay}>
          <TooltipTrigger delay={delay} render={<Button variant="secondary" />}>
            {label}
          </TooltipTrigger>
          <TooltipPopup>Opens after {delay} ms</TooltipPopup>
        </Tooltip>
      ))}
    </div>
  )
}
