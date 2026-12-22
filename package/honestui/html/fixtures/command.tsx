import { File as FileIcon, Search as SearchIcon } from "honestui/icons"

import {
  Command,
  CommandContent,
  CommandDialog,
  CommandDialogContent,
  CommandDialogTrigger,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandLabel,
  CommandSeparator,
  CommandShortcut,
} from "@/registry/default/ui/command"

import { fixture, Root } from "../fixture"

const parts = {
  "[data-slot=command-input-container] > div": "command-input-field",
  "[data-slot=command-input-container] > div > span": "command-input-leading-icon",
  "[data-slot=command-dialog-content] > h2": "command-dialog-title",
}

export default fixture({
  name: "command",
  element: "hui-command",
  parts,
  axes: {
    size: { values: ["lg", "sm", "default"], on: "command-input" },
  },
  render: ({ size }) => (
    <Command>
      <CommandInput size={size as never} leadingIcon={<SearchIcon />} placeholder="Search commands" />
      <CommandContent>
        <CommandEmpty>No matching commands.</CommandEmpty>
        <CommandGroup>
          <CommandLabel>Workspace</CommandLabel>
          <CommandItem leadingIcon={<FileIcon />} trailingIcon={<FileIcon />}>
            New document
          </CommandItem>
          <CommandItem disabled>Import file</CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup>
          <CommandLabel>Account</CommandLabel>
          <CommandItem>
            Open settings
            <CommandShortcut>⌘,</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </CommandContent>
      <CommandFooter>3 commands</CommandFooter>
    </Command>
  ),
  groups: [
    {
      parts,
      render: () => (
        <Root name="command-dialog">
          <CommandDialog open>
            <CommandDialogTrigger>Open command palette</CommandDialogTrigger>
            <CommandDialogContent title="Workspace commands">
              <Command>
                <CommandInput placeholder="Search commands" />
                <CommandContent>
                  <CommandEmpty>No matching commands.</CommandEmpty>
                  <CommandItem>New document</CommandItem>
                  <CommandItem>Open settings</CommandItem>
                </CommandContent>
              </Command>
            </CommandDialogContent>
          </CommandDialog>
        </Root>
      ),
    },
  ],
})
