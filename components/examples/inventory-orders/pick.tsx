"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

import { plural, type Order } from "./data";
import { pack, pickList, quantityOf } from "./model";
import { ACTIONS, SECONDARY, TOKENS } from "./ui";
import type { ShopState } from "./use-shop";
import { Vessel } from "./vessel";

/** One walk along the shelves for several orders. */
export function PickDialog({
  state,
  orders,
  open,
  onOpenChange,
}: {
  state: ShopState;
  orders: Order[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const items = pickList(state.shop, orders.map((order) => order.id));
  const total = quantityOf(orders.flatMap((order) => order.lines));
  const left = items.filter((item) => !picked.includes(item.product.id)).length;

  return (
    <Dialog
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) setPicked([]);
      }}
      open={open}
    >
      <DialogPopup className={cn(TOKENS, "w-[520px]")}>
        <DialogHeader>
          <DialogTitle>
            Pick {plural(total, "piece")} for {plural(orders.length, "order")}
          </DialogTitle>
        </DialogHeader>
        <DialogBody className="py-1">
          <ul>
            {items.map(({ product, quantity, orders: wanting }) => {
              const done = picked.includes(product.id);
              return (
                <li className="border-b-[0.5px] border-[var(--rule)] last:border-b-0" key={product.id}>
                  <label className="flex min-h-16 cursor-pointer items-center gap-4 py-2">
                    <Checkbox
                      checked={done}
                      onCheckedChange={(checked) =>
                        setPicked((current) =>
                          checked ? [...current, product.id] : current.filter((id) => id !== product.id),
                        )
                      }
                    />
                    <span className="w-6 text-[13px] leading-5 text-[var(--hui-color-foreground-base-secondary)] tabular-nums">
                      {product.bin}
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn("flex w-11 justify-center motion-safe:transition-opacity", done && "opacity-30")}
                    >
                      <Vessel className="h-11" form={product.form} glaze={product.glaze} tight />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm leading-5 font-medium tracking-[-0.006em]">
                        {product.name}, {product.glazeName.toLowerCase()}
                      </span>
                      <span className={cn("block truncate", SECONDARY)}>
                        {wanting.map((order) => order.id).join(", ")}
                      </span>
                    </span>
                    <span className="text-lg leading-6 tabular-nums">{quantity}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </DialogBody>
        <DialogFooter className={ACTIONS}>
          <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
          <Button
            disabled={left > 0}
            onClick={() => {
              onOpenChange(false);
              setPicked([]);
              state.act(`Packed ${plural(orders.length, "order")}`, pack(state.shop, orders.map((order) => order.id)));
            }}
          >
            {left > 0 ? `${plural(left, "shelf", "shelves")} to go` : `Pack ${plural(orders.length, "order")}`}
          </Button>
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  );
}
