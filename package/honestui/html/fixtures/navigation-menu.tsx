import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuLinkDescription,
  NavigationMenuLinkTitle,
  NavigationMenuList,
  NavigationMenuPositioner,
  NavigationMenuTrigger,
} from "@/registry/default/ui/navigation-menu"

import { fixture } from "../fixture"

export default fixture({
  name: "navigation-menu",
  parts: {
    // The trigger sizes any svg whose class has no "size-" in it, so the name keeps one.
    "[data-slot=navigation-menu-icon] > svg": "navigation-menu-chevron",
  },
  axes: {
    orientation: { values: ["horizontal", "vertical"], modifier: false },
    side: {
      values: ["bottom", "top", "left", "right"],
      on: "navigation-menu-positioner",
      modifier: false,
    },
  },
  render: ({ orientation, side }) => (
    <NavigationMenu defaultValue="product" orientation={orientation as never} viewport={false}>
      <NavigationMenuList>
        <NavigationMenuItem value="product">
          <NavigationMenuTrigger>Product</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink href="#components" active>
              <NavigationMenuLinkTitle>Components</NavigationMenuLinkTitle>
              <NavigationMenuLinkDescription>Accessible building blocks.</NavigationMenuLinkDescription>
            </NavigationMenuLink>
            <NavigationMenuLink href="#charts">
              <NavigationMenuLinkTitle>Charts</NavigationMenuLinkTitle>
              <NavigationMenuLinkDescription>Line, bar, area, and pie charts.</NavigationMenuLinkDescription>
            </NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="resources">
          <NavigationMenuTrigger>Resources</NavigationMenuTrigger>
          <NavigationMenuContent>
            <NavigationMenuLink href="#changelog">
              <NavigationMenuLinkTitle>Changelog</NavigationMenuLinkTitle>
            </NavigationMenuLink>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
      <NavigationMenuPositioner side={side as never} />
    </NavigationMenu>
  ),
  groups: [
    {
      axes: {
        variant: { values: ["panel", "trigger"], on: "navigation-menu-link" },
      },
      render: ({ variant }) => (
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuLink variant={variant as never} href="#examples">
                Examples
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      ),
    },
  ],
})
