"use client"

import * as React from "react"
import {
  FileText as FileTextIcon,
  Plus as PlusIcon,
  Search as SearchIcon,
  Settings as SettingsIcon,
  UserPlus as UserPlusIcon,
} from "honestui/icons"

import {
  Command,
  CommandContent,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandLabel,
  CommandShortcut,
} from "@/registry/default/ui/command"

const keyClassName =
  "inline-flex h-5 min-w-5 items-center justify-center rounded-[var(--hui-radius-1)] border-[0.5px] bg-background px-1 font-sans text-[11px]"

export default function CommandFooterDemo() {
  const [selected, setSelected] = React.useState("")

  return (
    <Command className="max-w-lg">
      <CommandInput autoFocus={false} leadingIcon={<SearchIcon />} placeholder="Type a command…" />
      <CommandContent>
        <CommandEmpty>No matching commands.</CommandEmpty>
        <CommandGroup>
          <CommandLabel>Quick actions</CommandLabel>
          <CommandItem
            leadingIcon={<PlusIcon />}
            trailingIcon={<CommandShortcut>⌘N</CommandShortcut>}
            onClick={() => setSelected("New document")}
          >
            New document
          </CommandItem>
          <CommandItem
            leadingIcon={<UserPlusIcon />}
            trailingIcon={<CommandShortcut>⌘I</CommandShortcut>}
            onClick={() => setSelected("Invite a teammate")}
          >
            Invite a teammate
          </CommandItem>
          <CommandItem
            leadingIcon={<FileTextIcon />}
            trailingIcon={<CommandShortcut>⌘O</CommandShortcut>}
            onClick={() => setSelected("Open a recent file")}
          >
            Open a recent file
          </CommandItem>
          <CommandItem
            leadingIcon={<SettingsIcon />}
            trailingIcon={<CommandShortcut>⌘,</CommandShortcut>}
            onClick={() => setSelected("Settings")}
          >
            Settings
          </CommandItem>
        </CommandGroup>
      </CommandContent>
      <CommandFooter>
        <span className="flex items-center gap-1.5">
          <kbd className={keyClassName}>↑</kbd>
          <kbd className={keyClassName}>↓</kbd>
          Move
        </span>
        <span className="flex items-center gap-1.5">
          <kbd className={keyClassName}>↵</kbd>
          Choose
        </span>
        <span aria-live="polite" className="ms-auto empty:hidden">{selected}</span>
      </CommandFooter>
    </Command>
  )
}
