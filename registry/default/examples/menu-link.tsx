import Link from "next/link"

import { Button } from "@/registry/default/ui/button"
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuTrigger,
} from "@/registry/default/ui/menu"

export default function MenuLinkDemo() {
  return (
    <Menu>
      <MenuTrigger render={<Button variant="secondary" />}>
        Help
      </MenuTrigger>
      <MenuPopup>
        <MenuItem render={<Link href="/docs/get-started" />}>
          Get started
        </MenuItem>
        <MenuItem render={<Link href="/docs/accessibility" />}>
          Accessibility
        </MenuItem>
        <MenuItem render={<Link href="/docs/changelog" />}>
          Changelog
        </MenuItem>
      </MenuPopup>
    </Menu>
  )
}
