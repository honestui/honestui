import {
  LogOut as LogOutIcon,
  Trash2 as Trash2Icon,
  TriangleAlert as TriangleAlertIcon,
} from "honestui/icons"

import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/registry/default/ui/alert-dialog"
import { Button } from "@/registry/default/ui/button"

const decisions = [
  {
    tone: "danger",
    icon: Trash2Icon,
    trigger: "Delete",
    title: "Delete this workspace?",
    description: "All 24 projects and their files are deleted for good.",
    confirm: "Delete workspace",
  },
  {
    tone: "warning",
    icon: TriangleAlertIcon,
    trigger: "Replace",
    title: "Replace the live version?",
    description: "Visitors see the new version right away. You can roll back later.",
    confirm: "Replace",
  },
  {
    tone: "neutral",
    icon: LogOutIcon,
    trigger: "Sign out",
    title: "Sign out of all devices?",
    description: "You will need your password to sign in again.",
    confirm: "Sign out",
  },
] as const

export default function AlertDialogMediaDemo() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {decisions.map(({ tone, icon: Icon, trigger, title, description, confirm }) => (
        <AlertDialog key={tone}>
          <AlertDialogTrigger render={<Button variant="outline" />}>
            {trigger}
          </AlertDialogTrigger>
          <AlertDialogPopup>
            <AlertDialogHeader>
              <AlertDialogMedia tone={tone}>
                <Icon />
              </AlertDialogMedia>
              <AlertDialogTitle>{title}</AlertDialogTitle>
              <AlertDialogDescription>{description}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogClose render={<Button variant="ghost" />}>
                Cancel
              </AlertDialogClose>
              <AlertDialogClose
                render={<Button variant={tone === "danger" ? "destructive" : "default"} />}
              >
                {confirm}
              </AlertDialogClose>
            </AlertDialogFooter>
          </AlertDialogPopup>
        </AlertDialog>
      ))}
    </div>
  )
}
