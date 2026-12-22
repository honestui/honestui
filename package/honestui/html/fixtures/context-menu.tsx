import { Copy as CopyIcon } from "honestui/icons"

import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuEmptyState,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "@/registry/default/ui/context-menu"

import { fixture, Root } from "../fixture"

const parts = {
  "[data-slot^=context-menu] > span[aria-hidden]:not(.ms-auto, [data-base-ui-focus-guard])": "context-menu-leading-icon",
  "[data-slot^=context-menu] > span.ms-auto": "context-menu-trailing-icon",
}

export default fixture({
  name: "context-menu",
  parts,
  axes: {
    inset: { values: [false, true], on: "context-menu-item", modifier: false },
    variant: { values: ["default", "destructive"], on: "context-menu-item", modifier: false },
    subTriggerInset: {
      values: [false, true],
      on: "context-menu-subtrigger",
      attr: "data-inset",
      modifier: false,
    },
  },
  render: ({ inset, variant, subTriggerInset }) => (
    <Root name="context-menu">
      <ContextMenu open>
        <ContextMenuTrigger>Right-click the file</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuGroup>
            <ContextMenuLabel>File</ContextMenuLabel>
            <ContextMenuItem
              inset={inset as never}
              variant={variant as never}
              leadingIcon={<CopyIcon />}
              trailingIcon={<CopyIcon />}
            >
              Copy link
            </ContextMenuItem>
            <ContextMenuItem inset={inset as never} variant={variant as never} disabled>
              Rename
            </ContextMenuItem>
          </ContextMenuGroup>
          <ContextMenuSeparator />
          <ContextMenuSub open>
            <ContextMenuSubTrigger inset={subTriggerInset as never}>Move to</ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuItem inset={inset as never} variant={variant as never}>
                Archive
              </ContextMenuItem>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuContent>
      </ContextMenu>
    </Root>
  ),
  groups: [
    {
      parts: {
        "[data-slot=context-menu-checkbox-item] > span:first-child": "context-menu-item-indicator",
        "[data-slot=context-menu-radio-item] > span:first-child": "context-menu-item-indicator",
        "[data-slot=context-menu-checkbox-item] > span:first-child > span": "context-menu-item-check",
        "[data-slot=context-menu-radio-item] > span:first-child > span": "context-menu-item-check",
      },
      render: () => (
        <Root name="context-menu">
          <ContextMenu open>
            <ContextMenuTrigger>Right-click the canvas</ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem>
                Zoom in
                <ContextMenuShortcut>⌘+</ContextMenuShortcut>
              </ContextMenuItem>
              <ContextMenuCheckboxItem defaultChecked>Show grid</ContextMenuCheckboxItem>
              <ContextMenuCheckboxItem>Show rulers</ContextMenuCheckboxItem>
              <ContextMenuRadioGroup defaultValue="fit">
                <ContextMenuRadioItem value="fit">Fit to screen</ContextMenuRadioItem>
                <ContextMenuRadioItem value="full">Full size</ContextMenuRadioItem>
              </ContextMenuRadioGroup>
            </ContextMenuContent>
          </ContextMenu>
        </Root>
      ),
    },
    {
      parts,
      render: () => (
        <Root name="context-menu">
          <ContextMenu autocomplete open>
            <ContextMenuTrigger>Right-click the file</ContextMenuTrigger>
            <ContextMenuContent searchPlaceholder="Search commands">
              <ContextMenuItem value="copy link">Copy link</ContextMenuItem>
              <ContextMenuItem value="rename">Rename</ContextMenuItem>
              <ContextMenuEmptyState>No matching commands.</ContextMenuEmptyState>
            </ContextMenuContent>
          </ContextMenu>
        </Root>
      ),
    },
  ],
})
