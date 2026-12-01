import { Button } from "@/registry/default/ui/button"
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

const sizes = [
  { label: "Small", width: "320px", className: "w-[320px]" },
  { label: "Default", width: "400px", className: undefined },
  { label: "Large", width: "640px", className: "w-[640px]" },
]

export default function DialogSizes() {
  return (
    <div className="flex flex-wrap gap-3">
      {sizes.map(({ label, width, className }) => (
        <Dialog key={label}>
          <DialogTrigger render={<Button variant="secondary" />}>
            {label}
          </DialogTrigger>
          <DialogPopup className={className}>
            <DialogHeader>
              <DialogTitle>Share report</DialogTitle>
              <DialogDescription>This dialog is {width} wide.</DialogDescription>
            </DialogHeader>
            <DialogBody>
              <p className="text-sm text-muted-foreground">
                Anyone in the workspace can open the Q3 revenue report.
              </p>
            </DialogBody>
            <DialogFooter>
              <DialogClose render={<Button variant="ghost" />}>
                Cancel
              </DialogClose>
              <DialogClose render={<Button />}>Share</DialogClose>
            </DialogFooter>
          </DialogPopup>
        </Dialog>
      ))}
    </div>
  )
}
