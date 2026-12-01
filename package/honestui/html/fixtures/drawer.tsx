import {
  Drawer,
  DrawerClose,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPopup,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/default/ui/drawer"

import { fixture, Root } from "../fixture"

const MODAL = { true: true, false: false, "trap-focus": "trap-focus" } as const

export default fixture({
  name: "drawer",
  element: "hui-drawer",
  parts: {
    "[data-slot=drawer-popup] > button": "drawer-dismiss",
    "[data-slot=drawer-popup] > button > span": "drawer-dismiss-label",
  },
  axes: {
    side: { values: ["bottom", "top", "right", "left"], on: "drawer", attr: "data-side" },
    // A string axis, because the prop is on by default and turning it off adds classes.
    modal: { values: ["true", "false", "trap-focus"], on: "drawer", attr: "data-modal", modifier: false },
  },
  render: ({ side, modal }) => (
    <Root name="drawer">
      <Drawer open side={side as never} modal={MODAL[modal as keyof typeof MODAL]}>
        <DrawerTrigger>Open filters</DrawerTrigger>
        <DrawerPopup>
          <DrawerHeader>
            <DrawerTitle>Filters</DrawerTitle>
            <DrawerDescription>Narrow the list of orders.</DrawerDescription>
          </DrawerHeader>
          <DrawerFooter>
            <DrawerClose>Done</DrawerClose>
          </DrawerFooter>
        </DrawerPopup>
      </Drawer>
    </Root>
  ),
})
