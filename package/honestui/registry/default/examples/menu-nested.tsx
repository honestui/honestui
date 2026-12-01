import { Button } from "@/registry/default/ui/button"
import {
  Menu,
  MenuItem,
  MenuPopup,
  MenuSub,
  MenuSubPopup,
  MenuSubTrigger,
  MenuTrigger,
} from "@/registry/default/ui/menu"

export default function MenuNestedDemo() {
  return (
    <Menu>
      <MenuTrigger render={<Button variant="secondary" />}>
        File actions
      </MenuTrigger>
      <MenuPopup>
        <MenuItem>Rename</MenuItem>
        <MenuSub>
          <MenuSubTrigger>Move to</MenuSubTrigger>
          <MenuSubPopup>
            <MenuItem>Design</MenuItem>
            <MenuItem>Engineering</MenuItem>
            <MenuItem>Marketing</MenuItem>
          </MenuSubPopup>
        </MenuSub>
        <MenuItem>Download</MenuItem>
      </MenuPopup>
    </Menu>
  )
}
