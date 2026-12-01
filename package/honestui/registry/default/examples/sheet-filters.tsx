"use client"

import * as React from "react"

import { Button } from "@/registry/default/ui/button"
import { Checkbox } from "@/registry/default/ui/checkbox"
import { Label } from "@/registry/default/ui/label"
import {
  Sheet,
  SheetClose,
  SheetFooter,
  SheetHeader,
  SheetPopup,
  SheetTitle,
  SheetTrigger,
} from "@/registry/default/ui/sheet"

const statuses = ["Draft", "Sent", "Paid", "Overdue"]

export default function SheetFilters() {
  const [selected, setSelected] = React.useState(["Overdue"])

  return (
    <Sheet modal={false} disablePointerDismissal>
      <SheetTrigger render={<Button variant="outline" />}>
        Filters{selected.length > 0 && ` (${selected.length})`}
      </SheetTrigger>
      <SheetPopup showBackdrop={false}>
        <SheetHeader>
          <SheetTitle>Filter invoices</SheetTitle>
        </SheetHeader>
        <fieldset className="grid gap-3 px-4">
          <legend className="mb-3 text-sm text-muted-foreground">Status</legend>
          {statuses.map((status) => (
            <Label key={status}>
              <Checkbox
                checked={selected.includes(status)}
                onCheckedChange={(checked) =>
                  setSelected((current) =>
                    checked
                      ? [...current, status]
                      : current.filter((item) => item !== status)
                  )
                }
              />
              {status}
            </Label>
          ))}
        </fieldset>
        <SheetFooter>
          <Button variant="ghost" onClick={() => setSelected([])}>
            Clear all
          </Button>
          <SheetClose render={<Button />}>Done</SheetClose>
        </SheetFooter>
      </SheetPopup>
    </Sheet>
  )
}
