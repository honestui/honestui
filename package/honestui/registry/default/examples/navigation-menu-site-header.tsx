"use client"

import { Button } from "@/registry/default/ui/button"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/registry/default/ui/navigation-menu"

const libraryLinks = [
  { href: "/docs/component-guide", label: "Components" },
  { href: "/docs/charts", label: "Charts" },
  { href: "/docs/icons", label: "Icons" },
] as const

export default function NavigationMenuSiteHeader() {
  return (
    <div className="flex w-full max-w-2xl flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border-[0.5px] border-border px-4 py-2">
      <span className="text-sm font-medium text-foreground">Northstar</span>
      <NavigationMenu aria-label="Main" className="me-auto">
        <NavigationMenuList>
          <NavigationMenuItem>
            <NavigationMenuTrigger>Library</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="m-0 grid list-none gap-[var(--hui-space-1)] p-0 sm:w-48">
                {libraryLinks.map((link) => (
                  <li key={link.href}>
                    <NavigationMenuLink href={link.href}>{link.label}</NavigationMenuLink>
                  </li>
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink variant="trigger" href="/docs/changelog">
              Changelog
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
      <Button size="sm">Sign in</Button>
    </div>
  )
}
