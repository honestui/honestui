import { Button } from "@/registry/default/ui/button"
import {
  Menu,
  MenuCheckboxItem,
  MenuPopup,
  MenuTrigger,
} from "@/registry/default/ui/menu"

export default function MenuCheckboxDemo() {
  return (
    <Menu>
      <MenuTrigger render={<Button variant="secondary" />}>
        View options
      </MenuTrigger>
      <MenuPopup>
        <MenuCheckboxItem defaultChecked>Show sidebar</MenuCheckboxItem>
        <MenuCheckboxItem defaultChecked>Show line numbers</MenuCheckboxItem>
        <MenuCheckboxItem>Wrap long lines</MenuCheckboxItem>
        <MenuCheckboxItem disabled>Show minimap</MenuCheckboxItem>
      </MenuPopup>
    </Menu>
  )
}
