"use client"

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuPositioner,
  NavigationMenuTrigger,
} from "@/registry/default/ui/navigation-menu"

const chartLinks = [
  { href: "/docs/charts/bar-chart/static", label: "Bar charts" },
  { href: "/docs/charts/line-chart/static", label: "Line charts" },
  { href: "/docs/charts/area-chart/static", label: "Area charts" },
] as const

export default function NavigationMenuVertical() {
  return (
    <NavigationMenu
      aria-label="Sidebar"
      orientation="vertical"
      viewport={false}
      className="w-44"
    >
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuLink
            variant="trigger"
            href="/docs/get-started"
            className="w-full justify-start"
          >
            Get started
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuTrigger className="w-full justify-between">Charts</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="m-0 grid list-none gap-[var(--hui-space-1)] p-0 sm:w-44">
              {chartLinks.map((link) => (
                <li key={link.href}>
                  <NavigationMenuLink href={link.href}>{link.label}</NavigationMenuLink>
                </li>
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink
            variant="trigger"
            href="/docs/icons"
            className="w-full justify-start"
          >
            Icons
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
      <NavigationMenuPositioner side="right" />
    </NavigationMenu>
  )
}
