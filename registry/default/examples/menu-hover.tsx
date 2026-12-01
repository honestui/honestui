import { Button } from "@/registry/default/ui/button"
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuTrigger,
} from "@/registry/default/ui/menu"

export default function MenuHoverDemo() {
  return (
    <Menu>
      <MenuTrigger openOnHover render={<Button variant="secondary" />}>
        Insert
      </MenuTrigger>
      <MenuPopup>
        <MenuItem>Image</MenuItem>
        <MenuItem>Table</MenuItem>
        <MenuItem>Code block</MenuItem>
      </MenuPopup>
    </Menu>
  )
}
