import { Button } from "@/registry/default/ui/button"
import {
  Sheet,
  SheetDescription,
  SheetHeader,
  SheetPopup,
  SheetTitle,
  SheetTrigger,
} from "@/registry/default/ui/sheet"

const sheets = [
  {
    side: "right",
    trigger: "Right",
    title: "Details",
    description: "Details, editing, and carts. This is the default.",
  },
  {
    side: "left",
    trigger: "Left",
    title: "Navigation",
    description: "Navigation drawers on small screens.",
  },
  {
    side: "top",
    trigger: "Top",
    title: "Search",
    description: "Site-wide search or an announcement.",
  },
  {
    side: "bottom",
    trigger: "Bottom",
    title: "Sort by",
    description: "Short pickers on phones.",
  },
] as const

export default function SheetPosition() {
  return (
    <div className="flex flex-wrap gap-2">
      {sheets.map((sheet) => (
        <Sheet key={sheet.side}>
          <SheetTrigger render={<Button variant="secondary" />}>
            {sheet.trigger}
          </SheetTrigger>
          <SheetPopup side={sheet.side}>
            <SheetHeader>
              <SheetTitle>{sheet.title}</SheetTitle>
              <SheetDescription>{sheet.description}</SheetDescription>
            </SheetHeader>
          </SheetPopup>
        </Sheet>
      ))}
    </div>
  )
}
