import { X as XIcon } from "honestui/icons"

import { Button } from "@/registry/default/ui/button"
import {
  Popover,
  PopoverClose,
  PopoverDescription,
  PopoverPopup,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/default/ui/popover"

export default function PopoverWithCloseDemo() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="secondary" />}>
        What’s new
      </PopoverTrigger>
      <PopoverPopup className="w-80">
        <div className="flex items-start justify-between gap-3">
          <PopoverTitle>Shared folders</PopoverTitle>
          <PopoverClose
            aria-label="Close"
            render={<Button variant="ghost" size="icon-sm" />}
          >
            <XIcon />
          </PopoverClose>
        </div>
        <PopoverDescription className="mt-2 mb-4">
          Move a project into a folder to share it with everyone on your team.
        </PopoverDescription>
        <PopoverClose render={<Button variant="secondary" />}>Got it</PopoverClose>
      </PopoverPopup>
    </Popover>
  )
}
