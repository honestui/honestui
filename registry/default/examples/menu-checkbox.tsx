"use client"

import { useState } from "react"

import { Button } from "@/registry/default/ui/button"
import {
  Menu,
  MenuCheckboxItem,
  MenuPopup,
  MenuTrigger,
} from "@/registry/default/ui/menu"

export default function MenuCheckboxDemo() {
  const [sidebar, setSidebar] = useState(true)
  const [lineNumbers, setLineNumbers] = useState(true)
  const [wrapLines, setWrapLines] = useState(false)
  const [autocomplete, setAutocomplete] = useState(true)
  const [preview, setPreview] = useState(true)
  const [sound, setSound] = useState(false)

  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Menu>
        <MenuTrigger render={<Button variant="secondary" />}>
          View options
        </MenuTrigger>
        <MenuPopup>
          <MenuCheckboxItem checked={sidebar} onCheckedChange={setSidebar}>
            Show sidebar
          </MenuCheckboxItem>
          <MenuCheckboxItem checked={lineNumbers} onCheckedChange={setLineNumbers}>
            Show line numbers
          </MenuCheckboxItem>
          <MenuCheckboxItem checked={wrapLines} onCheckedChange={setWrapLines}>
            Wrap long lines
          </MenuCheckboxItem>
          <MenuCheckboxItem disabled>Show minimap</MenuCheckboxItem>
        </MenuPopup>
      </Menu>
      <Menu>
        <MenuTrigger render={<Button variant="secondary" />}>
          Editor
        </MenuTrigger>
        <MenuPopup className="w-56">
          <MenuCheckboxItem variant="switch" checked={autocomplete} onCheckedChange={setAutocomplete}>
            Autocomplete
          </MenuCheckboxItem>
          <MenuCheckboxItem variant="switch" checked={preview} onCheckedChange={setPreview}>
            Live preview
          </MenuCheckboxItem>
          <MenuCheckboxItem variant="switch" checked={sound} onCheckedChange={setSound}>
            Sound when done
          </MenuCheckboxItem>
        </MenuPopup>
      </Menu>
    </div>
  )
}
