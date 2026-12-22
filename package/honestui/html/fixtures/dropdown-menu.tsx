import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLinkItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/registry/default/ui/dropdown-menu"

import { fixture, Root } from "../fixture"

const insetOn = (on: string) => ({ values: [false, true], on, attr: "data-inset", modifier: false })
// inset={false} renders data-inset="false", which the data-inset: classes still match.
const flag = (value: unknown) => value === true || undefined

export default fixture({
  name: "dropdown-menu",
  parts: {
    "[data-slot=menu-switch]": "dropdown-menu-switch",
    "[data-slot=menu-switch] > span": "dropdown-menu-switch-thumb",
    "[role=presentation]:has(> [role=menu])": "dropdown-menu-positioner",
    "[data-slot=dropdown-menu-checkbox-item-indicator] svg": "dropdown-menu-checkbox-item-icon",
    "[data-slot=dropdown-menu-radio-item-indicator] svg": "dropdown-menu-radio-item-icon",
    "[data-slot=dropdown-menu-sub-trigger] > svg": "dropdown-menu-sub-trigger-icon",
  },
  axes: {
    checkboxVariant: { values: ["default", "switch"], on: "dropdown-menu-checkbox-item", attr: "data-variant", modifier: false },
    inset: insetOn("dropdown-menu-item"),
    variant: { values: ["default", "destructive"], on: "dropdown-menu-item", modifier: false },
    labelInset: insetOn("dropdown-menu-label"),
    checkboxInset: insetOn("dropdown-menu-checkbox-item"),
    radioInset: insetOn("dropdown-menu-radio-item"),
    subTriggerInset: insetOn("dropdown-menu-sub-trigger"),
  },
  render: ({ checkboxVariant, inset, variant, labelInset, checkboxInset, radioInset, subTriggerInset }) => (
    <Root name="dropdown-menu">
      <DropdownMenu open>
        <DropdownMenuTrigger>Options</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuLabel inset={flag(labelInset)}>Project</DropdownMenuLabel>
            <DropdownMenuItem inset={flag(inset)} variant={variant as never}>
              Rename
              <DropdownMenuShortcut>F2</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem inset={flag(inset)} variant={variant as never} disabled>
              Archive
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuCheckboxItem variant={checkboxVariant as never} inset={flag(checkboxInset)} defaultChecked>
            Show sidebar
          </DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem variant={checkboxVariant as never} inset={flag(checkboxInset)}>Show toolbar</DropdownMenuCheckboxItem>
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup defaultValue="list">
            <DropdownMenuRadioItem inset={flag(radioInset)} value="list">
              List view
            </DropdownMenuRadioItem>
            <DropdownMenuRadioItem inset={flag(radioInset)} value="grid">
              Grid view
            </DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuSub open>
            <DropdownMenuSubTrigger inset={flag(subTriggerInset)}>Share</DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuItem inset={flag(inset)} variant={variant as never}>
                Copy link
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        </DropdownMenuContent>
      </DropdownMenu>
    </Root>
  ),
  groups: [
    {
      axes: {
        inset: { values: [false, true], on: "dropdown-menu-link-item", modifier: false },
        variant: { values: ["default", "destructive"], on: "dropdown-menu-link-item", modifier: false },
      },
      parts: { "[role=presentation]:has(> [role=menu])": "dropdown-menu-positioner" },
      render: ({ inset, variant }) => (
        <Root name="dropdown-menu">
          <DropdownMenu open>
            <DropdownMenuTrigger>Help</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLinkItem href="/docs" inset={flag(inset)} variant={variant as never}>
                Documentation
              </DropdownMenuLinkItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </Root>
      ),
    },
  ],
})
