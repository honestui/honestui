import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "@/registry/default/ui/dialog"

import { fixture, Root } from "../fixture"

export default fixture({
  name: "dialog",
  element: "hui-dialog",
  parts: {
    "[data-slot=dialog-popup] > button": "dialog-dismiss",
    "[data-slot=dialog-popup] > button > span": "dialog-dismiss-label",
  },
  axes: {
    size: { values: ["default", "sm", "lg", "xl", "full"], on: "dialog-popup" },
    mobileLayout: { values: ["center", "sheet"], on: "dialog-popup", attr: "data-mobile-layout", modifier: false },
    showCloseButton: { values: [true, false], on: "dialog-popup", attr: "data-close-button", modifier: false },
    // A string axis, because the prop is on by default and turning it off removes classes.
    showNestedAnimation: {
      values: ["true", "false"],
      on: "dialog-popup",
      attr: "data-nested-animation",
      modifier: false,
    },
  },
  render: ({ size, mobileLayout, showCloseButton, showNestedAnimation }) => (
    <Root name="dialog">
      <Dialog open>
        <DialogTrigger>Delete project</DialogTrigger>
        <DialogPopup
          size={size as never}
          mobileLayout={mobileLayout as never}
          showCloseButton={showCloseButton as boolean}
          showNestedAnimation={showNestedAnimation === "true"}
        >
          <DialogHeader>
            <DialogTitle>Delete project</DialogTitle>
            <DialogDescription>This removes the project and its history.</DialogDescription>
          </DialogHeader>
          <DialogBody>Type the project name to confirm.</DialogBody>
          <DialogFooter>
            <DialogClose>Cancel</DialogClose>
          </DialogFooter>
        </DialogPopup>
      </Dialog>
    </Root>
  ),
})
