import { Button } from "@/registry/default/ui/button"
import { Field, FieldControl, FieldLabel } from "@/registry/default/ui/field"
import {
  Sheet,
  SheetClose,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetPopup,
  SheetTitle,
  SheetTrigger,
} from "@/registry/default/ui/sheet"

const fields = [
  { label: "Company name", value: "Acme Inc." },
  { label: "Billing email", value: "billing@acme.com" },
  { label: "Street address", value: "120 King Street West" },
  { label: "Unit", value: "Suite 400" },
  { label: "City", value: "Toronto" },
  { label: "Province", value: "Ontario" },
  { label: "Postal code", value: "M5H 1J9" },
  { label: "Country", value: "Canada" },
  { label: "Tax number", value: "84512 0097 RT0001" },
  { label: "Purchase order", value: "PO-2291" },
  { label: "Invoice note", value: "Attention: Accounts payable" },
]

export default function SheetBillingDetails() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="secondary" />}>
        Edit billing details
      </SheetTrigger>
      <SheetPopup>
        <SheetHeader>
          <SheetTitle>Billing details</SheetTitle>
          <SheetDescription>Shown on every invoice.</SheetDescription>
        </SheetHeader>
        <div className="grid gap-4 px-4">
          {fields.map((field) => (
            <Field key={field.label}>
              <FieldLabel>{field.label}</FieldLabel>
              <FieldControl defaultValue={field.value} />
            </Field>
          ))}
        </div>
        <SheetFooter>
          <SheetClose render={<Button variant="ghost" />}>Cancel</SheetClose>
          <SheetClose render={<Button />}>Save details</SheetClose>
        </SheetFooter>
      </SheetPopup>
    </Sheet>
  )
}
