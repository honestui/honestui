import { Button } from "@/registry/default/ui/button"
import {
  Popover,
  PopoverDescription,
  PopoverPopup,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/default/ui/popover"

const sides = [
  { side: "top", label: "Top" },
  { side: "right", label: "Right" },
  { side: "bottom", label: "Bottom" },
  { side: "left", label: "Left" },
] as const

export default function PopoverPlacement() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {sides.map(({ side, label }) => (
        <Popover key={side}>
          <PopoverTrigger render={<Button variant="secondary" />}>
            {label}
          </PopoverTrigger>
          <PopoverPopup side={side} sideOffset={8} className="w-56">
            <PopoverTitle>Last export</PopoverTitle>
            <PopoverDescription>Finished today at 09:40.</PopoverDescription>
          </PopoverPopup>
        </Popover>
      ))}
    </div>
  )
}
