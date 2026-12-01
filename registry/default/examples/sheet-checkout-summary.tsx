import { Button } from "@/registry/default/ui/button"
import { Separator } from "@/registry/default/ui/separator"
import {
  Sheet,
  SheetClose,
  SheetFooter,
  SheetHeader,
  SheetPopup,
  SheetTitle,
  SheetTrigger,
} from "@/registry/default/ui/sheet"

const lines = [
  { label: "Pro plan, 3 seats", amount: "$87.00" },
  { label: "Extra storage", amount: "$12.00" },
  { label: "Tax", amount: "$7.92" },
]

export default function SheetCheckoutSummary() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="secondary" />}>
        View order
      </SheetTrigger>
      <SheetPopup>
        <SheetHeader>
          <SheetTitle>Order summary</SheetTitle>
        </SheetHeader>
        <dl className="grid gap-3 px-4 text-sm tabular-nums">
          {lines.map((line) => (
            <div key={line.label} className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{line.label}</dt>
              <dd>{line.amount}</dd>
            </div>
          ))}
          <Separator />
          <div className="flex justify-between gap-4 font-medium">
            <dt>Total</dt>
            <dd>$106.92</dd>
          </div>
        </dl>
        <SheetFooter className="sm:*:w-full">
          <SheetClose render={<Button />}>Continue to payment</SheetClose>
        </SheetFooter>
      </SheetPopup>
    </Sheet>
  )
}
