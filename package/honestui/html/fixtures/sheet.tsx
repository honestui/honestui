import {
  Sheet,
  SheetClose,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetPopup,
  SheetTitle,
  SheetTrigger,
} from "@/registry/default/ui/sheet"

import { fixture, Root } from "../fixture"

export default fixture({
  name: "sheet",
  element: "hui-sheet",
  parts: {
    "[data-slot=sheet-popup] > button": "sheet-dismiss",
    "[data-slot=sheet-popup] > button > span": "sheet-dismiss-label",
  },
  axes: {
    side: { values: ["right", "left", "top", "bottom"], on: "sheet-popup" },
    showCloseButton: { values: [true, false], on: "sheet-popup", attr: "data-close-button", modifier: false },
  },
  render: ({ side, showCloseButton }) => (
    <Root name="sheet">
      <Sheet open>
        <SheetTrigger>Edit profile</SheetTrigger>
        <SheetPopup side={side as never} showCloseButton={showCloseButton as boolean}>
          <SheetHeader>
            <SheetTitle>Edit profile</SheetTitle>
            <SheetDescription>Changes are saved to your account.</SheetDescription>
          </SheetHeader>
          <SheetFooter>
            <SheetClose>Cancel</SheetClose>
          </SheetFooter>
        </SheetPopup>
      </Sheet>
    </Root>
  ),
})
