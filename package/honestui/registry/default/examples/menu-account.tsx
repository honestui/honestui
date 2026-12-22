import {
  ChevronsUpDown as ChevronsUpDownIcon,
  CreditCard as CreditCardIcon,
  BookOpen as BookOpenIcon,
  Settings as SettingsIcon,
  Users as UsersIcon,
} from "honestui/icons"

import { Avatar, AvatarFallback } from "@/registry/default/ui/avatar"
import { Button } from "@/registry/default/ui/button"
import {
  Menu,
  MenuLinkItem,
  MenuPopup,
  MenuSeparator,
  MenuTrigger,
} from "@/registry/default/ui/menu"

export default function MenuAccount() {
  return (
    <Menu>
      <MenuTrigger
        render={<Button variant="ghost" className="h-auto w-56 max-w-full justify-start gap-3 px-2 py-2 text-start" />}
      >
        <Avatar size="3">
          <AvatarFallback>AO</AvatarFallback>
        </Avatar>
        <span className="grid min-w-0 flex-1">
          <span className="truncate text-sm">Amara Okafor</span>
          <span className="truncate text-xs font-normal text-muted-foreground">Northwind</span>
        </span>
        <ChevronsUpDownIcon className="text-muted-foreground" />
      </MenuTrigger>
      <MenuPopup className="w-56" side="top">
        <MenuLinkItem href="/docs/saas/settings#profile-settings">
          <SettingsIcon />
          Settings
        </MenuLinkItem>
        <MenuLinkItem href="/docs/saas/billing#billing-overview">
          <CreditCardIcon />
          Plan and billing
        </MenuLinkItem>
        <MenuLinkItem href="/docs/saas/team#team-members">
          <UsersIcon />
          Members
        </MenuLinkItem>
        <MenuSeparator />
        <MenuLinkItem href="/docs/get-started">
          <BookOpenIcon />
          Documentation
        </MenuLinkItem>
      </MenuPopup>
    </Menu>
  )
}
