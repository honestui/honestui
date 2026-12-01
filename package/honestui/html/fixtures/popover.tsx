import {
  Popover,
  PopoverAnchor,
  PopoverClose,
  PopoverDescription,
  PopoverPopup,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/default/ui/popover"

import { fixture, Root } from "../fixture"

export default fixture({
  name: "popover",
  element: "hui-popover",
  render: () => (
    <Root name="popover">
      <Popover open>
        <PopoverAnchor>
          <PopoverTrigger>Share</PopoverTrigger>
        </PopoverAnchor>
        <PopoverPopup>
          <PopoverTitle>Share this page</PopoverTitle>
          <PopoverDescription>Anyone with the link can view it.</PopoverDescription>
          <PopoverClose>Done</PopoverClose>
        </PopoverPopup>
      </Popover>
    </Root>
  ),
})
