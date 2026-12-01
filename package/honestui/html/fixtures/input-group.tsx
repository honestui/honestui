import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/registry/default/ui/input-group"

import { fixture } from "../fixture"

// InputGroupInput and InputGroupButton are an Input and a Button whose classes
// are merged with the group's own, so they are parts of this component.
const parts = {
  "[data-slot=input-group] > [data-slot=input-control]": "input-group-input",
  "[data-slot=input-group] [data-slot=button]": "input-group-button",
  "[data-slot=input-group-addon] > span": "input-group-text",
}

export default fixture({
  name: "input-group",
  element: "hui-input-group",
  parts,
  axes: {
    align: {
      values: ["inline-start", "inline-end", "block-start", "block-end"],
      on: "input-group-addon",
    },
    // The input and the textarea share a slot. Nothing but the tag tells them apart.
    control: { values: ["input", "textarea"], on: "input-group-control" },
    type: { values: ["text", "search", "file"], on: "input-group-control", attr: "type", modifier: false },
  },
  render: ({ align, control, type }) => (
    <InputGroup>
      {control === "textarea" ? (
        <InputGroupTextarea placeholder="Write a reply" />
      ) : (
        <InputGroupInput type={type as string} placeholder="example.com" />
      )}
      <InputGroupAddon align={align as never}>
        <InputGroupText>https://</InputGroupText>
      </InputGroupAddon>
    </InputGroup>
  ),
  groups: [
    {
      parts,
      axes: {
        variant: {
          values: ["ghost", "default", "accent", "destructive", "secondary", "outline", "destructive-outline", "link"],
          on: "input-group-button",
        },
        size: { values: ["xs", "sm", "icon-xs", "icon-sm"], on: "input-group-button" },
      },
      render: ({ variant, size }) => (
        <InputGroup>
          <InputGroupInput placeholder="Discount code" />
          <InputGroupAddon align="inline-end">
            <InputGroupButton variant={variant as never} size={size as never}>
              Apply
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      ),
    },
  ],
})
