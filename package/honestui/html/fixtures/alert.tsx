import {
  Alert,
  AlertAction,
  AlertClose,
  AlertDescription,
  AlertDialog,
  AlertDialogBody,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogTrigger,
  AlertTitle,
} from "@/registry/default/ui/alert"

import { fixture, Root } from "../fixture"

export default fixture({
  name: "alert",
  axes: {
    variant: ["default", "info", "success", "warning", "error"],
  },
  render: ({ variant }) => (
    <Alert variant={variant as never}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
      </svg>
      <AlertTitle>Payment method expiring</AlertTitle>
      <AlertDescription>Update your card before March 1 to keep your plan.</AlertDescription>
      <AlertAction>
        <a href="/billing">Update card</a>
      </AlertAction>
    </Alert>
  ),
  groups: [
    {
      parts: { "[data-slot=alert-close] > svg": "alert-close-icon" },
      render: () => (
        <Alert>
          <AlertTitle>Version 2.4 is available</AlertTitle>
          <AlertDescription>Reload to get the latest fixes.</AlertDescription>
          <AlertClose />
        </Alert>
      ),
    },
    {
      axes: {
        tone: ["neutral", "info", "success", "warning", "danger"],
      },
      render: ({ tone }) => (
        <AlertDialogMedia tone={tone as never}>
          <svg viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="9" />
          </svg>
        </AlertDialogMedia>
      ),
    },
    {
      parts: {
        "div:has(> div > [data-slot=alert-dialog-popup])": "alert-dialog-viewport",
        "div:has(> [data-slot=alert-dialog-popup])": "alert-dialog-positioner",
      },
      render: () => (
        <Root name="alert-dialog">
          <AlertDialog open>
            <AlertDialogTrigger>Delete project</AlertDialogTrigger>
            <AlertDialogPopup>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete project?</AlertDialogTitle>
                <AlertDialogDescription>This removes the project and its history.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogBody>Type the project name to confirm.</AlertDialogBody>
              <AlertDialogFooter>
                <AlertDialogClose>Cancel</AlertDialogClose>
              </AlertDialogFooter>
            </AlertDialogPopup>
          </AlertDialog>
        </Root>
      ),
    },
  ],
})
