import {
  Menu,
  MenuCheckboxItem,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuLinkItem,
  MenuPopup,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuShortcut,
  MenuSub,
  MenuSubPopup,
  MenuSubTrigger,
  MenuTrigger,
} from "@/registry/default/ui/menu"

import { fixture, Root } from "../fixture"

// inset={false} renders data-inset="false", which the data-inset: classes still match.
const flag = (value: unknown) => value === true || undefined

export default fixture({
  name: "menu",
  parts: {
    "[data-slot=menu-switch]": "menu-switch",
    "[data-slot=menu-switch] > span": "menu-switch-thumb",
    "[data-slot=menu-checkbox-item] > .col-start-1": "menu-checkbox-item-indicator",
    "[data-slot=menu-checkbox-item] > .col-start-1 > svg": "menu-checkbox-item-icon",
    "[data-slot=menu-checkbox-item] > .col-start-2": "menu-checkbox-item-label",
    "[data-slot=menu-radio-item] > .col-start-1": "menu-radio-item-indicator",
    "[data-slot=menu-radio-item] > .col-start-1 > svg": "menu-radio-item-icon",
    "[data-slot=menu-radio-item] > .col-start-2": "menu-radio-item-label",
    "[data-slot=menu-sub-trigger] > svg": "menu-sub-trigger-icon",
  },
  axes: {
    checkboxVariant: { values: ["default", "switch"], on: "menu-checkbox-item", attr: "data-variant", modifier: false },
    inset: { values: [false, true], on: "menu-item", modifier: false },
    variant: { values: ["default", "destructive"], on: "menu-item", modifier: false },
    labelInset: { values: [false, true], on: "menu-label", attr: "data-inset", modifier: false },
    subTriggerInset: { values: [false, true], on: "menu-sub-trigger", attr: "data-inset", modifier: false },
  },
  render: ({ checkboxVariant, inset, variant, labelInset, subTriggerInset }) => (
    <Root name="menu">
      <Menu open>
        <MenuTrigger>Options</MenuTrigger>
        <MenuPopup>
          <MenuGroup>
            <MenuGroupLabel inset={flag(labelInset)}>Project</MenuGroupLabel>
            <MenuItem inset={flag(inset)} variant={variant as never}>
              Rename
              <MenuShortcut>F2</MenuShortcut>
            </MenuItem>
            <MenuItem inset={flag(inset)} variant={variant as never} disabled>
              Archive
            </MenuItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuCheckboxItem variant={checkboxVariant as never} defaultChecked>Show sidebar</MenuCheckboxItem>
          <MenuCheckboxItem variant={checkboxVariant as never}>Show toolbar</MenuCheckboxItem>
          <MenuSeparator />
          <MenuRadioGroup defaultValue="list">
            <MenuRadioItem value="list">List view</MenuRadioItem>
            <MenuRadioItem value="grid">Grid view</MenuRadioItem>
          </MenuRadioGroup>
          <MenuSeparator />
          <MenuSub open>
            <MenuSubTrigger inset={flag(subTriggerInset)}>Share</MenuSubTrigger>
            <MenuSubPopup>
              <MenuItem inset={flag(inset)} variant={variant as never}>
                Copy link
              </MenuItem>
            </MenuSubPopup>
          </MenuSub>
        </MenuPopup>
      </Menu>
    </Root>
  ),
  groups: [
    {
      axes: {
        inset: { values: [false, true], on: "menu-link-item", modifier: false },
        variant: { values: ["default", "destructive"], on: "menu-link-item", modifier: false },
      },
      parts: { "[role=presentation]:has(> [role=menu])": "menu-positioner" },
      render: ({ inset, variant }) => (
        <Root name="menu">
          <Menu open>
            <MenuTrigger>Help</MenuTrigger>
            <MenuPopup>
              <MenuLinkItem href="/docs" inset={flag(inset)} variant={variant as never}>
                Documentation
              </MenuLinkItem>
            </MenuPopup>
          </Menu>
        </Root>
      ),
    },
  ],
})
