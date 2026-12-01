"use client";

import { useState } from "react";
import { MapPin, Package, RotateCcw, Truck } from "honestui/icons";

import { BouncyAccordion, type BouncyAccordionItem } from "@/registry/default/animated/bouncy-accordion";

const items: BouncyAccordionItem[] = [
  {
    id: "packed",
    title: "Packed",
    icon: <Package className="size-4" />,
    description: "Your order left the Columbus warehouse on Monday at 9:12 AM.",
  },
  {
    id: "transit",
    title: "In transit",
    icon: <Truck className="size-4" />,
    description: (
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        <dt>Carrier</dt>
        <dd className="text-foreground">Northwind Freight</dd>
        <dt>Last scan</dt>
        <dd className="text-foreground">Pittsburgh, 6:40 AM</dd>
        <dt>Arrives</dt>
        <dd className="text-foreground">Thursday</dd>
      </dl>
    ),
  },
  {
    id: "address",
    title: "Delivery address",
    icon: <MapPin className="size-4" />,
    description: (
      <>
        214 Elm Street, Apartment 3.{" "}
        <a href="#delivery-address" className="text-foreground underline underline-offset-4">
          Change the address
        </a>
      </>
    ),
  },
  { id: "return", title: "Start a return (after delivery)", icon: <RotateCcw className="size-4" />, disabled: true },
];

export default function BouncyAccordionOrder() {
  const [open, setOpen] = useState<string | null>("transit");

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <p className="px-1 text-sm font-semibold text-foreground">Order 10482</p>
      <BouncyAccordion items={items} value={open} onValueChange={setOpen} collapsible={false} />
    </div>
  );
}
