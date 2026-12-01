"use client"

import * as React from "react"
import {
  Copy as CopyIcon,
  Pencil as PencilIcon,
  Trash as TrashIcon,
} from "honestui/icons"

import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarTrigger,
} from "@/registry/default/ui/menubar"

const widths: Record<string, string> = {
  narrow: "max-w-xs",
  wide: "max-w-full",
}

export default function MenubarEditor() {
  const [showWordCount, setShowWordCount] = React.useState(true)
  const [width, setWidth] = React.useState("narrow")
  const [status, setStatus] = React.useState("All changes saved")

  return (
    <div className="w-full max-w-xl overflow-hidden rounded-lg border-[0.5px] border-border">
      <div className="flex items-center justify-between gap-3 border-b-[0.5px] border-border p-2">
        <Menubar className="border-0 bg-transparent p-0 shadow-none">
          <MenubarMenu>
            <MenubarTrigger>Document</MenubarTrigger>
            <MenubarContent>
              <MenubarItem onClick={() => setStatus("Renaming document")}>
                <PencilIcon />
                Rename
              </MenubarItem>
              <MenubarItem onClick={() => setStatus("Copy created")}>
                <CopyIcon />
                Make a copy
              </MenubarItem>
              <MenubarSeparator />
              <MenubarItem
                variant="destructive"
                onClick={() => setStatus("Moved to trash")}
              >
                <TrashIcon />
                Move to trash
              </MenubarItem>
            </MenubarContent>
          </MenubarMenu>
          <MenubarMenu>
            <MenubarTrigger>View</MenubarTrigger>
            <MenubarContent>
              <MenubarCheckboxItem
                checked={showWordCount}
                onCheckedChange={setShowWordCount}
              >
                Word count
              </MenubarCheckboxItem>
              <MenubarSeparator />
              <MenubarRadioGroup value={width} onValueChange={setWidth}>
                <MenubarRadioItem value="narrow">Narrow page</MenubarRadioItem>
                <MenubarRadioItem value="wide">Full width</MenubarRadioItem>
              </MenubarRadioGroup>
            </MenubarContent>
          </MenubarMenu>
        </Menubar>
        <span role="status" className="truncate text-xs text-muted-foreground">
          {status}
        </span>
      </div>
      <div className="min-h-40 p-6">
        <div className={`mx-auto ${widths[width]}`}>
          <p className="m-0 text-sm font-medium text-foreground">Launch notes</p>
          <p className="mt-2 mb-0 text-sm text-muted-foreground">
            The new billing page ships on Tuesday. Support has the updated
            answers, and invoices keep their current layout.
          </p>
        </div>
      </div>
      {showWordCount ? (
        <div className="border-t-[0.5px] border-border px-4 py-2 text-xs text-muted-foreground">
          20 words
        </div>
      ) : null}
    </div>
  )
}
