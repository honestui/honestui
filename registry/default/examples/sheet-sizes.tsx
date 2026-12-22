import { Button } from "@/registry/default/ui/button"
import {
  Sheet,
  SheetDescription,
  SheetHeader,
  SheetPopup,
  SheetTitle,
  SheetTrigger,
} from "@/registry/default/ui/sheet"

const sizes = [
  { label: "Small", size: "sm", use: "Navigation and short lists." },
  { label: "Default", size: "default", use: "Details and simple forms." },
  { label: "Large", size: "lg", use: "Longer forms and activity." },
  { label: "Extra large", size: "xl", use: "Tables and side-by-side content." },
  { label: "Full", size: "full", use: "A whole page without leaving this one." },
] as const

export default function SheetSizes() {
  return (
    <div className="@container/sizes flex w-full justify-center">
      <div className="flex max-w-72 flex-wrap justify-center gap-2 @[26rem]/sizes:max-w-none">
        {sizes.map(({ label, size, use }) => (
          <Sheet key={size}>
            <SheetTrigger render={<Button variant="secondary" />}>
              {label}
            </SheetTrigger>
            <SheetPopup size={size}>
              <SheetHeader>
                <SheetTitle>Order 1042</SheetTitle>
                <SheetDescription>{use}</SheetDescription>
              </SheetHeader>
            </SheetPopup>
          </Sheet>
        ))}
      </div>
    </div>
  )
}
