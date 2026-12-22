"use client"

import { useState } from "react"

import { Button } from "@/registry/default/ui/button"
import {
  Menu,
  MenuPopup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuTrigger,
} from "@/registry/default/ui/menu"

export default function MenuRadioGroupDemo() {
  const [theme, setTheme] = useState("system")

  return (
    <Menu>
      <MenuTrigger render={<Button variant="secondary" />}>
        Theme
      </MenuTrigger>
      <MenuPopup>
        <MenuRadioGroup value={theme} onValueChange={setTheme}>
          <MenuRadioItem value="light">Light</MenuRadioItem>
          <MenuRadioItem value="dark">Dark</MenuRadioItem>
          <MenuRadioItem value="system">System</MenuRadioItem>
        </MenuRadioGroup>
      </MenuPopup>
    </Menu>
  )
}
