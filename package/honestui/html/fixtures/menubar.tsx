import {
  Menubar,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "@/registry/default/ui/menubar"

import { fixture, use } from "../fixture"

export default fixture({
  name: "menubar",
  parts: {
    // MenubarContent renders Menu's positioner. Menu's own parts inside it are marked with use().
    "[data-slot=menu-positioner]": "menubar-positioner",
  },
  axes: {
    orientation: { values: ["horizontal", "vertical"], modifier: false },
  },
  render: ({ orientation }) => (
    <Menubar orientation={orientation as never}>
      <MenubarMenu open>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarGroup {...use("menu-group")}>
            <MenubarLabel {...use("menu-label")}>Document</MenubarLabel>
            <MenubarItem {...use("menu-item")}>
              New document
              <MenubarShortcut {...use("menu-shortcut")}>Ctrl+N</MenubarShortcut>
            </MenubarItem>
          </MenubarGroup>
          <MenubarSeparator {...use("menu-separator")} />
          <MenubarItem {...use("menu-item")}>Print</MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
      </MenubarMenu>
    </Menubar>
  ),
})
