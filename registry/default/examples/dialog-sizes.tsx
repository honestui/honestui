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
  { label: "Small", size: "sm", use: "A quick confirmation or one field." },
  { label: "Default", size: "default", use: "Most forms." },
  { label: "Large", size: "lg", use: "Forms with two columns." },
  { label: "Extra large", size: "xl", use: "Tables and previews." },
  { label: "Full", size: "full", use: "Editors that need the whole window." },
] as const

export default function DialogSizes() {
  return (
    <div className="@container/sizes flex w-full justify-center">
      <div className="flex max-w-72 flex-wrap justify-center gap-2 @[26rem]/sizes:max-w-none">
        {sizes.map(({ label, size, use }) => (
          <Dialog key={size}>
            <DialogTrigger render={<Button variant="secondary" />}>
              {label}
            </DialogTrigger>
            <DialogPopup size={size}>
              <DialogHeader>
                <DialogTitle>Share report</DialogTitle>
                <DialogDescription>{use}</DialogDescription>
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
    </div>
  )
}
